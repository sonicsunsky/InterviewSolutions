import type { InterviewQuestion } from '../types';

export const SWE_QUESTIONS: InterviewQuestion[] = [
  {
    id: 's1',
    layerId: 'swe',
    difficulty: 'L2',
    type: 'coding',
    frequency: 'high',
    readMinutes: 6,
    title: {
      zh: 'Python 异步并发实战（asyncio / FastAPI）：如何安全并发聚合多个 LLM / RAG 调用、限流、超时并避免阻塞事件循环？',
      en: 'Python Async Concurrency (asyncio / FastAPI): How do you fan out LLM/RAG calls with bounded concurrency, timeouts, cancellation, and zero event-loop blocking?'
    },
    tags: ['Python asyncio', 'FastAPI', 'Semaphore', 'Event Loop', 'TaskGroup'],
    testedPoints: {
      zh: [
        'FastAPI 中 `async def` 里调用同步阻塞 SDK（如同步 `requests` / 重 CPU 分词）如何冻死整个 Worker 事件循环',
        '用 `asyncio.Semaphore` 控制最大并发度，防止一次批处理瞬间打爆上游 429 限流或数据库连接池',
        '`asyncio.gather(..., return_exceptions=True)` vs Python 3.11+ `asyncio.TaskGroup` 的取消传播差异',
        'CPU 密集任务（PDF 解析、本地 Embedding、大规模切分）下沉到 `asyncio.to_thread` 或独立进程池/队列'
      ],
      en: [
        'How calling blocking I/O or heavy CPU code inside FastAPI `async def` freezes the entire event loop',
        'Bounding concurrency with `asyncio.Semaphore` to avoid upstream 429 storms and DB pool exhaustion',
        '`asyncio.gather(return_exceptions=True)` vs `asyncio.TaskGroup` structured cancellation semantics',
        'Offloading CPU-bound parsing/tokenization to `asyncio.to_thread` or worker process pools'
      ]
    },
    interviewerIntent: {
      zh: '几乎所有 Python AI 后端面试都会考的实战题：很多人写 FastAPI 接口全标 `async def`，里面却塞了同步 SDK 和同步 PDF 解析，并发一到 20 就雪崩。',
      en: 'A classic Python AI backend screen: many developers mark FastAPI routes `async def` while calling sync SDKs or PDF parsers inside, collapsing throughput at 20 concurrent users.'
    },
    tldr: {
      zh: [
        '黄金法则：在 `async def` 协程里，任何超过 ~10ms 的同步操作（同步 HTTP SDK、同步 DB 驱动、PDF/OCR 解析、大文本正则/分词）都会卡死整个单线程事件循环！IO 必须用原生异步客户端（`httpx.AsyncClient` / `AsyncOpenAI` / `asyncpg`），CPU 密集必须卸载到进程池或 Celery/Cloud Tasks。',
        '高并发批处理（如同时做 200 个 Chunk 摘要）绝不能裸跑 `asyncio.gather(*all_200)`，必须用 `asyncio.Semaphore(max_concurrency)` 限流，并给每个子任务套独立 `asyncio.wait_for` 超时。',
        '需要「全成或全撤」（如并发查 3 路强制依赖）用 `asyncio.TaskGroup`（一个失败自动取消其余）；需要「部分降级可用」（如 3 路检索允许 1 路超时）用 `gather(..., return_exceptions=True)`。',
        '客户端中途断开连接时，务必监测 `await request.is_disconnected()` 及时取消后台 LLM 流式任务，防止白烧 Token！'
      ],
      en: [
        'Golden rule: never run blocking I/O or >10ms CPU work inside `async def`! Use true async clients (`httpx.AsyncClient`, `asyncpg`) for I/O and offload CPU-heavy PDF parsing/chunking to process pools or background workers.',
        'Never launch unbounded `asyncio.gather(*200_tasks)`: bound fan-out with `asyncio.Semaphore` and per-task `asyncio.wait_for` timeouts.',
        'Use `asyncio.TaskGroup` for all-or-nothing dependencies (auto-cancels siblings on error) and `gather(..., return_exceptions=True)` for partial-degradation fan-out (e.g., hybrid search).',
        'Check `request.is_disconnected()` during streaming endpoints so disconnected clients cancel upstream LLM calls and stop burning tokens.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. FastAPI `async def` vs `def` 经典面试陷阱', en: '1. FastAPI `async def` vs `def` Trap' },
        body: {
          zh: '在 FastAPI/Starlette 中：普通 `def` 路由会被框架自动丢到线程池（AnyIO ThreadPool，默认 40 线程）执行，不会阻塞主事件循环；而 `async def` 路由直接在主事件循环执行！如果你在 `async def` 里调了一个同步的 `requests.post()`，那 3 秒内整个进程的所有其他请求（包括 `/healthz` 探针！）全部卡死，甚至触发容器健康检查重启。',
          en: 'FastAPI runs plain `def` endpoints in a threadpool, whereas `async def` runs directly on the main event loop. Calling sync `requests.post()` inside `async def` freezes the entire process — even `/healthz` probes — causing container restarts.'
        }
      }
    ],
    codeExample: {
      language: 'python',
      title: {
        zh: '带并发限流、单任务超时与部分失败容错的异步扇出聚合器',
        en: 'Bounded Async Fan-Out Aggregator with Per-Task Timeout & Graceful Degradation'
      },
      code: `import asyncio
from typing import Awaitable, Callable, TypeVar

T = TypeVar("T")
R = TypeVar("R")

async def bounded_map(
    items: list[T],
    worker: Callable[[T], Awaitable[R]],
    *,
    max_concurrency: int = 8,
    timeout_s: float = 10.0,
) -> tuple[list[R], list[tuple[int, Exception]]]:
    """Run async jobs with bounded concurrency, per-item timeout, and partial-failure capture."""
    sem = asyncio.Semaphore(max_concurrency)
    results: list[R | None] = [None] * len(items)
    errors: list[tuple[int, Exception]] = []

    async def _run(idx: int, item: T) -> None:
        async with sem:
            try:
                results[idx] = await asyncio.wait_for(worker(item), timeout=timeout_s)
            except Exception as exc:
                errors.append((idx, exc))

    await asyncio.gather(*(_run(i, item) for i, item in enumerate(items)))
    ok = [r for r in results if r is not None]
    return ok, errors`
    },
    followUps: [
      {
        q: { zh: '为什么复用全局 `httpx.AsyncClient` 连接池对 AI 服务的 P95 延迟影响巨大？', en: 'Why does reusing a single `httpx.AsyncClient` pool significantly reduce AI API P95 latency?' },
        a: {
          zh: '每次新建 Client 都要重新做 DNS + TCP 三次握手 + TLS 1.3 握手（多出 100–300ms 且易耗尽本地 ephemeral ports）。通过 FastAPI `lifespan` 创建全局单例连接池并启用 HTTP/2 复用，可稳定压低首字延迟。',
          en: 'Creating a new client per request pays DNS + TCP + TLS overhead (100–300ms) and risks ephemeral port exhaustion. Initialize one shared pool in FastAPI `lifespan` with keep-alive / HTTP/2.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '在协程内调用 `time.sleep()` 而不是 `await asyncio.sleep()`。',
        '用 `asyncio.create_task()` 触发后台任务但不保存任务引用，导致 Python GC 在任务执行中途悄悄回收取消该 Task。'
      ],
      en: [
        'Calling `time.sleep()` instead of `await asyncio.sleep()` inside async code.',
        'Fire-and-forget `asyncio.create_task()` without storing strong references, risking garbage-collection mid-execution.'
      ]
    }
  },
  {
    id: 's2',
    layerId: 'swe',
    difficulty: 'L2',
    type: 'system-design',
    frequency: 'high',
    readMinutes: 6,
    title: {
      zh: 'AI 应用 API 设计实战：SSE vs WebSocket 如何选？如何设计类型安全的流式事件协议、断线恢复与幂等性？',
      en: 'AI API Design: SSE vs WebSocket, typed streaming event contracts (TypeScript/Zod), reconnect resume, and idempotency.'
    },
    tags: ['SSE', 'WebSocket', 'TypeScript / Zod', 'API Design', 'Streaming Protocol'],
    testedPoints: {
      zh: [
        'SSE（Server-Sent Events）vs WebSocket vs HTTP Long Polling 的底层协议与运维差异',
        '结构化流式事件信封设计：`text_delta`、`tool_start`、`tool_result`、`citation`、`usage`、`error`、`done`',
        'Nginx / Cloud Run / CDN 代理层的缓冲坑（`X-Accel-Buffering: no`、心跳保活防 60s 空闲断连）',
        'POST 请求带 `Idempotency-Key` + `Last-Event-ID` 断点续传设计'
      ],
      en: [
        'SSE vs WebSocket protocol, firewall/proxy compatibility, and scaling trade-offs',
        'Typed streaming event envelope: `text_delta`, `tool_start`, `tool_result`, `citation`, `usage`, `error`, `done`',
        'Proxy buffering gotchas (`X-Accel-Buffering: no`, `Cache-Control: no-cache`, keepalive heartbeats)',
        'POST `Idempotency-Key` and `Last-Event-ID` stream resumption'
      ]
    },
    interviewerIntent: {
      zh: '考察全栈 AI 工程师的核心接口设计功底——能否设计出既丝滑又经得起弱网、刷新页面和网关代理考验的流式 API。',
      en: 'Tests full-stack API craft: can you design a typed streaming protocol that survives flaky networks, proxies, and page reloads?'
    },
    tldr: {
      zh: [
        '文本/Agent 生成本质是「客户端发一次请求 → 服务端持续推送事件」，**SSE（`text/event-stream`）完胜 WebSocket**：基于纯 HTTP/2 多路复用、天然穿透企业防火墙与 CDN、无状态负载均衡友好、配合 `fetch` + `ReadableStream` 支持 POST Body 和自定义 Auth Header。',
        '只有在需要「毫秒级全双工双向流」（如实时语音对话 Audio-to-Audio、协作白板）时，才选 WebSocket 或 WebRTC。',
        '流式事件必须使用判别联合类型（Discriminated Union + Zod 校验），把文本增量、工具进度、引用来源、Token 统计和错误语义彻底分离，前端无需拿正则去文本里硬抠状态。',
        '三大生产细节：① 设置 `Content-Type: text/event-stream`、`Cache-Control: no-cache, no-transform`、`X-Accel-Buffering: no` 防代理攒包；② 每 15 秒发一条 `: keepalive\\n\\n` 注释心跳防 LB 空闲踢断；③ 后端将事件流同时写入 Redis Stream，支持页面刷新后按 `Last-Event-ID` 续接！'
      ],
      en: [
        'For chat & agent streaming (one request → stream of server updates), **SSE** beats WebSockets: standard HTTP/2 multiplexing, proxy/firewall friendly, easy stateless scaling, and works over `POST` via `fetch` + `ReadableStream` with custom auth headers.',
        'Reserve WebSockets/WebRTC for full-duplex real-time audio/video or high-frequency bidirectional collaboration.',
        'Model SSE payloads as a strict Discriminated Union (validated with Zod) separating `text_delta`, `tool_start`, `tool_result`, `citation`, `usage`, and `error` events.',
        'Three production musts: (1) Set `Cache-Control: no-cache, no-transform` & `X-Accel-Buffering: no`; (2) Send `: keepalive\\n\\n` every 15s during slow reasoning/tool steps; (3) Persist events in Redis Streams so page reloads resume from `Last-Event-ID`.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. SSE vs WebSocket 选型对照表', en: '1. SSE vs WebSocket Comparison' },
        body: {
          zh: '面试官问为什么主流 LLM API（OpenAI、Anthropic、Gemini）清一色用 SSE 而不是 WebSocket 时，直接给出以下四点：',
          en: 'Why OpenAI, Anthropic, and Gemini standardize on SSE over WebSockets for text/agent APIs:'
        },
        table: {
          headers: {
            zh: ['对比项', 'SSE (HTTP Streaming)', 'WebSocket'],
            en: ['Factor', 'SSE (HTTP Streaming)', 'WebSocket']
          },
          rows: [
            {
              zh: ['通信方向', '单向服务端推流（完美契合 LLM 生成）', '全双工双向（适合实时语音/游戏）'],
              en: ['Direction', 'Server → Client (matches LLM generation)', 'Full-duplex (realtime voice / multiplayer)']
            },
            {
              zh: ['基础设施穿透', '纯 HTTP/1.1 & HTTP/2，企业代理/API 网关零阻力', '需 Upgrade 握手，部分公司防火墙/代理拦截'],
              en: ['Infra / Proxies', 'Plain HTTP/1.1 & HTTP/2, gateway-friendly', 'Upgrade handshake; stricter proxy/LB handling']
            },
            {
              zh: ['鉴权与压缩', '复用标准 Authorization Header 与 HTTP/2 复用', '浏览器原生 WS API 不支持自定义 Auth Header'],
              en: ['Auth & Multiplexing', 'Standard Bearer headers & HTTP/2 streams', 'Browser WS API lacks custom Authorization headers']
            },
            {
              zh: ['断线恢复', '原生 `id:` + `Last-Event-ID` 语义清晰', '需自行设计心跳与重连协议'],
              en: ['Resumption', 'Built-in `id:` + `Last-Event-ID` convention', 'Custom heartbeat & replay protocol required']
            }
          ]
        }
      }
    ],
    codeExample: {
      language: 'typescript',
      title: {
        zh: 'TypeScript + Zod 判别联合流式事件契约与安全 SSE 写入器',
        en: 'TypeScript + Zod Discriminated SSE Event Contract & Writer'
      },
      code: `import { z } from 'zod';

export const StreamEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text_delta'), delta: z.string() }),
  z.object({ type: z.literal('tool_start'), callId: z.string(), toolName: z.string() }),
  z.object({ type: z.literal('tool_result'), callId: z.string(), ok: z.boolean(), summary: z.string() }),
  z.object({ type: z.literal('citation'), docId: z.string(), title: z.string(), snippet: z.string() }),
  z.object({ type: z.literal('usage'), inputTokens: z.number(), outputTokens: z.number(), cachedTokens: z.number() }),
  z.object({ type: z.literal('error'), code: z.string(), retryable: z.boolean(), message: z.string() }),
  z.object({ type: z.literal('done'), finishReason: z.enum(['stop', 'length', 'aborted']) }),
]);

export type StreamEvent = z.infer<typeof StreamEventSchema>;

export function formatSseFrame(eventId: number, payload: StreamEvent): string {
  // Always validate contract at boundary before streaming to clients
  const safe = StreamEventSchema.parse(payload);
  return \`id: \${eventId}\\nevent: \${safe.type}\\ndata: \${JSON.stringify(safe)}\\n\\n\`;
}`
    },
    followUps: [
      {
        q: { zh: '流已经开始了（已经发了 HTTP 200 OK），第 5 秒模型上游突然报错 503，怎么通知前端？', en: 'HTTP 200 was already sent when the stream started — how do you report a mid-stream error at second 5?' },
        a: {
          zh: 'HTTP 状态码一旦发出就无法改成 503！必须在 SSE 协议内发送一个显式的 `event: error` 帧（携带 `code`, `retryable`, `message`），然后关闭流；绝不能静默断开连接让前端误以为回答自然结束了。',
          en: 'You cannot change HTTP 200 once flushed. Emit an explicit `event: error` frame with `code`, `retryable`, and `message`, then end the stream — never drop silently so the client mistakes truncation for completion.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '忘了关闭 Nginx/反向代理缓冲（`X-Accel-Buffering: no`）或开了全响应 Gzip 压缩缓冲，导致所有 token 憋 10 秒后一次性弹出来。',
        '用浏览器原生 `EventSource` 直接发长 Prompt，把敏感上下文拼在 GET URL Query String 里，既超长又泄露到服务器访问日志。'
      ],
      en: [
        'Forgetting `X-Accel-Buffering: no` or buffering gzip middleware, causing tokens to stall and dump all at once.',
        'Using GET `EventSource` with user prompts in query parameters — hitting URL length limits and leaking prompts into access logs.'
      ]
    }
  },
  {
    id: 's3',
    layerId: 'swe',
    difficulty: 'L2',
    type: 'system-design',
    frequency: 'high',
    readMinutes: 6,
    title: {
      zh: 'AI 应用数据库架构设计：如何用 PostgreSQL + pgvector + Redis 撑起会话、混合检索、记忆与限流全套数据需求？',
      en: 'AI Database Architecture: How do you power conversations, hybrid search, memory, and rate limiting cleanly with PostgreSQL + pgvector + Redis?'
    },
    tags: ['PostgreSQL', 'pgvector', 'Redis', 'Data Modeling', 'Indexing'],
    testedPoints: {
      zh: [
        '为什么早期到中大规模（千万级向量以内）优先 PostgreSQL + pgvector + tsvector，而非过早拆分独立向量库',
        '树形会话模型（支持编辑重生成/分支对话）的 Schema 设计',
        'PostgreSQL 关键索引组合：B-Tree（tenant/session）、GIN（tsvector 全文与 acl_groups 数组）、HNSW（pgvector）',
        'Redis 的精准定位：Token 桶限流、热会话缓存、SSE 断线续传 Stream 与分布式锁'
      ],
      en: [
        'Why PostgreSQL + pgvector + tsvector beats a separate vector DB up to ~10M vectors (ACID consistency, zero dual-write)',
        'Branching conversation schema supporting message edits and regeneration',
        'Composite index strategy: B-Tree (tenant/session), GIN (full-text + ACL arrays), HNSW (vectors)',
        'Focused Redis role: TPM/RPM token buckets, hot session cache, SSE resume streams & distributed locks'
      ]
    },
    interviewerIntent: {
      zh: '考察务实的系统架构能力：能否避免「简历驱动架构」（一上来堆 Mongo + Pinecone + Neo4j + Kafka），用最精简可靠的数据底座解决问题并知道何时扩容拆分。',
      en: 'Tests pragmatic systems thinking: avoiding resume-driven complexity (Mongo + Pinecone + Neo4j + Kafka on day 1) while knowing exact scaling inflection points.'
    },
    tldr: {
      zh: [
        '90% 的生产 AI 应用，**PostgreSQL（+ pgvector + tsvector）+ Redis** 就是黄金双件套：业务元数据、文档 ACL 权限、全文倒排与向量全部在同一事务内 ACID 一致，彻底消除「删了业务文档却忘了删向量库」的双写脏数据问题。',
        '会话表设计支持「分支重生成」：每条消息记录 `parent_message_id` 和 `conversation_id`，用户编辑历史消息或点击「重新生成」时新建分支而不覆盖历史，兼顾审计与体验。',
        '高频写优化：流式生成时绝不每来一个 token 就 UPDATE 一次数据库！只在内存中累积（或写入 Redis），等流结束或每段工具调用完成时做一次批量落库。',
        '明确拆分阈值：当向量突破千万级高 QPS、或分析型 Trace 日志写入量极大时，再把向量迁往专用检索引擎（Qdrant/Milvus/Elasticsearch）、把 Trace 迁往 ClickHouse。'
      ],
      en: [
        'For 90% of AI apps, **PostgreSQL (+ pgvector + tsvector) + Redis** is the optimal stack: ACID transactions across docs, ACLs, full-text, and vectors with zero dual-write drift.',
        'Model messages with `parent_message_id` so edits and regenerations branch cleanly without losing history.',
        'Never UPDATE PostgreSQL on every streamed token: buffer in memory/Redis and flush once on turn completion or tool boundaries.',
        'Know your split thresholds: migrate vectors to dedicated engines (Qdrant/Milvus) beyond ~10M high-QPS vectors and move high-volume traces to ClickHouse.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. PostgreSQL 与 Redis 职责清晰分工', en: '1. Clean Split Between PostgreSQL and Redis' },
        body: {
          zh: '每个组件只做自己最擅长的事：',
          en: 'Assign each data store strictly to its strengths:'
        },
        table: {
          headers: {
            zh: ['存储层', '承载数据', '关键索引 / 数据结构'],
            en: ['Store', 'Responsibilities', 'Key Indexes / Structures']
          },
          rows: [
            {
              zh: ['PostgreSQL', '用户/租户、会话与分支消息、文档 Chunk + Embedding + Full-Text、Agent Checkpoints、审计账单', 'B-Tree `(tenant_id, created_at)`, GIN (`acl_groups`, `tsv`), HNSW (`vector_cosine_ops`)'],
              en: ['PostgreSQL', 'Tenants, branching chats, chunks + embeddings + FTS, Agent checkpoints, billing ledger', 'B-Tree `(tenant_id, created_at)`, GIN (`acl_groups`, `tsv`), HNSW (`vector_cosine_ops`)']
            },
            {
              zh: ['Redis', '租户 RPM/TPM 滑动窗口限流、热工作记忆缓存、SSE 断点续传事件流、幂等去重 Key', 'Lua Token Bucket、`XADD/XREAD` Stream、`SET NX EX`'],
              en: ['Redis', 'Tenant RPM/TPM rate limits, hot working state, SSE replay buffers, idempotency locks', 'Lua Token Bucket, Redis Streams (`XADD`), `SET NX EX`']
            }
          ]
        }
      }
    ],
    codeExample: {
      language: 'sql',
      title: {
        zh: '支持多租户、分支对话与混合检索的核心 PostgreSQL Schema',
        en: 'Core PostgreSQL Schema for Branching Chats & Multi-Tenant Hybrid Search'
      },
      code: `CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE messages (
  id UUID PRIMARY KEY,
  conversation_id UUID NOT NULL,
  parent_message_id UUID REFERENCES messages(id), -- Enables edit & regenerate branching
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'tool')),
  content JSONB NOT NULL,
  token_usage JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_messages_conv_time ON messages (conversation_id, created_at);

CREATE TABLE knowledge_chunks (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  doc_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  acl_groups TEXT[] NOT NULL DEFAULT '{}',
  content TEXT NOT NULL,
  tsv TSVECTOR GENERATED ALWAYS AS (to_tsvector('simple', content)) STORED,
  embedding VECTOR(1536) NOT NULL
);
CREATE INDEX idx_chunks_tenant_active ON knowledge_chunks (tenant_id) WHERE status = 'active';
CREATE INDEX idx_chunks_acl_gin ON knowledge_chunks USING GIN (acl_groups);
CREATE INDEX idx_chunks_tsv_gin ON knowledge_chunks USING GIN (tsv);
CREATE INDEX idx_chunks_vec_hnsw ON knowledge_chunks USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 128);`
    },
    followUps: [
      {
        q: { zh: '高并发 AI 服务里数据库连接池很容易被打满，最常见原因是什么？', en: 'What is the #1 cause of DB connection pool exhaustion in AI backends?' },
        a: {
          zh: '把慢速外部 LLM HTTP 调用（动辄 5–30 秒）包在了数据库事务里！必须严守「先查库关连接 → 调 LLM → 再开短事务写回结果」，绝不在等待 LLM 返回期间持有 DB 连接。',
          en: 'Holding an open DB transaction across a 10–30 second LLM API call! Always fetch context → release DB connection → call LLM → open a short transaction to persist results.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '在等待 LLM 流式输出长达 20 秒的期间一直占用 PostgreSQL 事务连接，50 个并发用户就把 DB 打挂。',
        '每收到一个流式 Token 片段就执行一次 DB `UPDATE`，把磁盘 IOPS 写爆。'
      ],
      en: [
        'Holding a PostgreSQL transaction open during a 20-second LLM call, starving the connection pool at 50 users.',
        'Issuing a DB `UPDATE` on every single streamed token chunk.'
      ]
    }
  },
  {
    id: 's4',
    layerId: 'swe',
    difficulty: 'L2',
    type: 'coding',
    frequency: 'high',
    readMinutes: 6,
    title: {
      zh: '前后端 AI 交互体验工程：如何实现无闪烁流式 Markdown/代码渲染、Tool Call 进度态、中断生成（AbortController）与智能滚底？',
      en: 'AI Frontend Streaming UX: How do you engineer flicker-free streaming Markdown, Tool-Call timelines, AbortController cancellation, and smart auto-scroll?'
    },
    tags: ['Streaming UI', 'AbortController', 'React Performance', 'Markdown Streaming', 'Tool UX'],
    testedPoints: {
      zh: [
        '为什么每来一个字符就全量 `setState` 重解析整篇 Markdown 会在长回答时掉帧卡顿',
        '帧级批处理（`requestAnimationFrame`）+ 块级 Memo 化（已闭合段落不重渲染，仅更新最后一个活跃块）',
        '未闭合代码块（```）与引用角标 `[doc_1]` 的平滑渐进渲染策略',
        '`AbortController` 优雅中断生成、保留已生成内容、以及用户上滑阅读时不强制拉回底部的「粘性滚动（Sticky Auto-Scroll）」'
      ],
      en: [
        'Why re-parsing the entire Markdown document on every token causes jank on long responses',
        '`requestAnimationFrame` token batching + block-level memoization (freeze completed blocks, update only the active tail)',
        'Graceful rendering of unclosed fenced code blocks and interactive citation badges `[doc_1]`',
        '`AbortController` stop-generation with partial preservation + sticky auto-scroll that respects manual scroll-up'
      ]
    },
    interviewerIntent: {
      zh: '全栈 AI 工程师高频实战题：模型能力一样时，流式交互体验的细腻度直接决定产品质感。',
      en: 'A favorite full-stack AI question: when underlying models are comparable, streaming UI craft makes or breaks product polish.'
    },
    tldr: {
      zh: [
        '流式渲染防卡顿核心两招：① 用缓冲队列 + `requestAnimationFrame` 将高频 SSE Chunk 合并为最多 60fps 的状态提交；② 把 Markdown 按双换行/代码块拆成稳定 Block 列表，历史已完成 Block 用 `React.memo` 冻结，仅重渲染最后一个活跃 Block。',
        '停止生成（Stop Generating）：把 `AbortController.signal` 传给 `fetch`，点击停止时立刻中止请求（服务端同步感应断开停止计费），同时在前端保留已输出文本并标记 `aborted`，不清空屏幕。',
        '智能滚底（Sticky Auto-Scroll）：只当用户处于底部阈值内（如距底 < 48px）才随新 Token 自动滚动；一旦用户向上滚动回看前文，立即暂停自动拉底并浮现「回到底部」按钮。',
        'Agent 工具调用可视化：用结构化时间线展示每个 Tool 的 `running → done / error` 折叠态，减少用户 10 秒白屏焦虑（Perceived Latency）。'
      ],
      en: [
        'Eliminate streaming jank with two patterns: (1) batch incoming SSE tokens via `requestAnimationFrame` (max 60 commits/sec); (2) split Markdown into memoized completed blocks so only the active tail block re-renders.',
        'Stop Generating: wire `AbortController.signal` to `fetch` so aborting stops client rendering AND triggers server-side disconnect cleanup while preserving partial output.',
        'Sticky Auto-Scroll: auto-scroll only while the user is within ~48px of the bottom; if the user scrolls up to read, immediately yield control and show a "Jump to latest" button.',
        'Render structured Tool Call timelines (`running → done/error`) so multi-step agent latency feels transparent rather than frozen.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. 流式 SSE 逐帧消费中的常见解析 Bug', en: '1. Classic SSE Chunk-Boundary Parsing Bug' },
        body: {
          zh: '网络层 `ReadableStream` 的一个 `Uint8Array` chunk 绝不保证刚好对齐一行 JSON！它可能把一个 UTF-8 中文字符劈成两半，也可能把两条 `data: {...}\\n\\n` 粘在一起或从中间截断。必须使用 `new TextDecoder().decode(value, { stream: true })` 处理多字节 UTF-8 跨块，并维护字符串 `buffer` 按 `\\n\\n` 拆分完整事件帧，残余部分留给下一块拼接。',
          en: 'A network `ReadableStream` chunk rarely aligns with SSE frame boundaries — it can split multi-byte UTF-8 characters or cut a JSON line in half. Always pass `{ stream: true }` to `TextDecoder.decode()` and accumulate a line buffer splitting on `\\n\\n`.'
        }
      }
    ],
    codeExample: {
      language: 'typescript',
      title: {
        zh: '健壮的 POST SSE 流消费器（含跨块 UTF-8 解码、帧缓冲与 AbortController）',
        en: 'Robust POST SSE Consumer with UTF-8 Stream Decoding & AbortController'
      },
      code: `export async function consumePostSse(
  url: string,
  body: unknown,
  onEvent: (eventType: string, data: unknown) => void,
  signal: AbortSignal
) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(\`HTTP \${res.status}\`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    // { stream: true } prevents corrupting multi-byte UTF-8 characters split across chunks
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split('\\n\\n');
    buffer = frames.pop() ?? ''; // Keep incomplete trailing frame for next chunk

    for (const frame of frames) {
      if (!frame.trim() || frame.startsWith(':')) continue; // Ignore keepalive comments
      let eventType = 'message';
      const dataLines: string[] = [];
      for (const line of frame.split('\\n')) {
        if (line.startsWith('event:')) eventType = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
      }
      if (dataLines.length > 0) {
        onEvent(eventType, JSON.parse(dataLines.join('\\n')));
      }
    }
  }
}`
    },
    followUps: [
      {
        q: { zh: '如果用户在 Agent 执行长任务时刷新了浏览器，怎么无缝恢复正在生成的流？', en: 'How do you recover a live Agent stream if the user refreshes the page?' },
        a: {
          zh: '后端把生成任务解耦到独立 Worker 并将 SSE 帧追加写入 Redis Stream（带短 TTL）；前端发起生成后立即拿到 `run_id` 写入 URL 或状态，刷新后通过 `GET /runs/:id/stream?last_event_id=N` 重播缺失帧并无缝衔接实时流。',
          en: 'Decouple execution into a background worker appending frames to a short-TTL Redis Stream keyed by `run_id`; on reload, reconnect via `GET /runs/:id/stream?last_event_id=N` to replay missed frames and attach live.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '忽略 `TextDecoder` 的 `{ stream: true }` 参数，导致中文流式输出偶尔蹦出乱码方块 ``。',
        '每次收到 SSE token 强制调用 `scrollIntoView()`，导致用户根本无法往上滑看前面的代码。'
      ],
      en: [
        'Omitting `{ stream: true }` in `TextDecoder`, producing random replacement characters `` on CJK/emoji streams.',
        'Forcing `scrollIntoView()` on every token, fighting users who try to scroll up.'
      ]
    }
  },
  {
    id: 's5',
    layerId: 'swe',
    difficulty: 'L3',
    type: 'coding',
    frequency: 'high',
    readMinutes: 7,
    title: {
      zh: '手撕高频工程题：实现一个带 Token 预算控制、指数退避抖动重试（Exponential Backoff + Jitter）与熔断器的异步 LLM Gateway 客户端',
      en: 'Live Coding Classic: Implement an async LLM Gateway client with Token Budget enforcement, Exponential Backoff + Jitter retries, and a Circuit Breaker.'
    },
    tags: ['Live Coding', 'Circuit Breaker', 'Exponential Backoff', 'Jitter', 'Resilience'],
    testedPoints: {
      zh: [
        '熔断器三态状态机：`CLOSED`（正常）→ `OPEN`（连续失败达阈值直接快速失败）→ `HALF_OPEN`（冷却后放行探测请求）',
        '区分可重试错误（429/5xx/Timeout）与不可重试错误（400/401/403）',
        '支持解析上游 `Retry-After` 响应头并结合 Full Jitter 计算退避时间',
        '预算硬上限保护，防止单次任务或租户超额消耗'
      ],
      en: [
        '3-state Circuit Breaker state machine: `CLOSED` → `OPEN` (fast-fail) → `HALF_OPEN` (probe after cooldown)',
        'Separating retryable errors (429/5xx/timeout) from non-retryable client errors (400/401/403)',
        'Honoring upstream `Retry-After` headers with Full Jitter exponential backoff',
        'Hard token/cost budget guard preventing runaway spend'
      ]
    },
    interviewerIntent: {
      zh: '一线 AI 公司最爱的 45 分钟系统编码题（替代传统纯 LeetCode 动态规划）：直接检验代码结构、边界意识、状态机清晰度与并发工程素养。',
      en: 'A favorite 45-minute practical coding round at top AI companies — tests clean state-machine design, edge cases, and production resilience over textbook puzzles.'
    },
    tldr: {
      zh: [
        '现场编码先和面试官对齐 4 个接口契约：① 哪些状态码可重试（429/500/502/503/504/超时）；② 熔断阈值与冷却窗口；③ 退避上限与 Full Jitter；④ Token 预算超限是直接拒绝还是降级。',
        '熔断器逻辑必须极简清晰：`CLOSED` 累计失败达 `failure_threshold` 切 `OPEN`；`OPEN` 期间快速报错不打上游；超过 `recovery_timeout` 后切 `HALF_OPEN` 放行 1 个探针，成功则复位 `CLOSED`，失败立刻重回 `OPEN`。',
        '退避公式用 Full Jitter：`sleep = random.uniform(0, min(max_delay, base_delay * 2**attempt))`，若上游返回 `Retry-After` 则取其较大值。',
        '写完核心代码后主动补讲单测用例（400 不重试、429 退避成功、连续 503 触发熔断、冷却后半开恢复、超预算拒绝）。'
      ],
      en: [
        'Clarify 4 requirements before coding: retryable status codes (429/5xx/timeouts), breaker failure threshold & cooldown, backoff cap + jitter, and budget enforcement behavior.',
        'Keep the Circuit Breaker crystal clear: `CLOSED` → `OPEN` after N consecutive failures (fast-fail) → `HALF_OPEN` after cooldown (single probe) → `CLOSED` on success or back to `OPEN` on failure.',
        'Use Full Jitter: `random.uniform(0, min(max_delay, base_delay * 2**attempt))`, respecting `Retry-After` if larger.',
        'Walk through 5 unit tests proactively: no retry on 400, backoff recovery on 429, breaker opens on 503 streak, half-open recovery, and budget rejection.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. 面试现场加分细节（Senior Signal）', en: '1. Senior-Level Details That Impress Interviewers' },
        body: {
          zh: '除了写出能跑的状态机，主动提及以下三点立刻加分：',
          en: 'Mentioning these three details after writing the clean implementation elevates the round:'
        },
        bullets: {
          zh: [
            '单调时钟：熔断冷却时间必须用 `time.monotonic()` 而不是 `time.time()`，防止 NTP 校时回拨导致熔断永不恢复。',
            'Half-Open 并发闸门：在 `HALF_OPEN` 状态下用布尔标记/锁只放行 1 个探测请求，避免 100 个并发协程同时穿透打死刚恢复的上游。',
            '跨进程共享：单机内存熔断器适合单实例快速保护；多副本部署时可将滑动窗口失败率放进 Redis 共享，或由 Envoy/Gateway 统一熔断。'
          ],
          en: [
            'Use monotonic clock (`time.monotonic()`) for cooldowns so NTP clock adjustments never stall recovery.',
            'Gate `HALF_OPEN` with a single-probe flag/lock so 100 concurrent callers don\'t stampede a recovering provider.',
            'Explain scaling: in-memory breaker protects per-instance; multi-replica clusters share failure counts in Redis or delegate to an Envoy/AI Gateway.'
          ]
        }
      }
    ],
    codeExample: {
      language: 'python',
      title: {
        zh: '完整可运行：带熔断器、Full Jitter 退避与 Token 预算控制的异步 LLM Gateway',
        en: 'Complete Async LLM Gateway with Circuit Breaker, Full Jitter & Token Budget'
      },
      code: `import asyncio
import random
import time
from dataclasses import dataclass

RETRYABLE_STATUS = {429, 500, 502, 503, 504}

class UpstreamError(Exception):
    def __init__(self, status: int, message: str, retry_after: float | None = None):
        super().__init__(message)
        self.status = status
        self.retry_after = retry_after

class CircuitBreaker:
    def __init__(self, failure_threshold: int = 3, recovery_timeout: float = 30.0):
        self.failure_threshold = failure_threshold
        self.recovery_timeout = recovery_timeout
        self.state = "CLOSED"
        self.failures = 0
        self.opened_at = 0.0
        self._probe_in_flight = False

    def allow_request(self) -> bool:
        if self.state == "CLOSED":
            return True
        if self.state == "OPEN":
            if time.monotonic() - self.opened_at >= self.recovery_timeout:
                self.state = "HALF_OPEN"
                self._probe_in_flight = True
                return True
            return False
        # HALF_OPEN: allow only one probe at a time
        if not self._probe_in_flight:
            self._probe_in_flight = True
            return True
        return False

    def record_success(self) -> None:
        self.state = "CLOSED"
        self.failures = 0
        self._probe_in_flight = False

    def record_failure(self) -> None:
        self._probe_in_flight = False
        self.failures += 1
        if self.state == "HALF_OPEN" or self.failures >= self.failure_threshold:
            self.state = "OPEN"
            self.opened_at = time.monotonic()

@dataclass
class ResilientLlmGateway:
    max_token_budget: int
    max_retries: int = 3
    base_delay: float = 0.5
    max_delay: float = 8.0

    def __post_init__(self):
        self.used_tokens = 0
        self.breaker = CircuitBreaker()

    async def call(self, provider_fn, estimated_tokens: int) -> dict:
        if self.used_tokens + estimated_tokens > self.max_token_budget:
            raise RuntimeError("Token budget exceeded")

        for attempt in range(self.max_retries + 1):
            if not self.breaker.allow_request():
                raise RuntimeError("Circuit breaker is OPEN; fast-failing")
            try:
                resp = await provider_fn()
                self.breaker.record_success()
                self.used_tokens += resp["usage"]["total_tokens"]
                return resp
            except UpstreamError as exc:
                is_retryable = exc.status in RETRYABLE_STATUS
                if is_retryable:
                    self.breaker.record_failure()
                if not is_retryable or attempt == self.max_retries:
                    raise
                cap = min(self.max_delay, self.base_delay * (2 ** attempt))
                delay = random.uniform(0, cap)
                if exc.retry_after is not None:
                    delay = max(delay, min(exc.retry_after, self.max_delay))
                await asyncio.sleep(delay)
        raise RuntimeError("Unreachable")`
    },
    followUps: [
      {
        q: { zh: '高并发下 `self.used_tokens + estimated_tokens > self.max_token_budget` 会不会有并发竞态超支？', en: 'Can concurrent callers race past the token budget check?' },
        a: {
          zh: '会的！两个协程同时检查预算通过后都会发起调用。修复：用 `asyncio.Lock`（或分布式 Redis Lua 原子脚本）在请求前**预扣（Reserve）** `estimated_tokens`，调用完成后再按 `actual - estimated` 差额退还或补扣。',
          en: 'Yes! Fix it by atomically reserving `estimated_tokens` before the call (via `asyncio.Lock` or Redis Lua) and reconciling `actual - estimated` after completion.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '400 客户端参数错误也计入熔断器失败计数，导致一个用户的脏请求把整个上游通道熔断影响全部用户。',
        '用固定间隔重试（如每次都 sleep 1s）且不加随机抖动，引发惊群。'
      ],
      en: [
        'Counting client 400 errors toward Circuit Breaker failure thresholds, letting one bad payload trip the breaker for everyone.',
        'Using fixed retry sleeps without jitter, causing synchronized retry storms.'
      ]
    }
  }
];

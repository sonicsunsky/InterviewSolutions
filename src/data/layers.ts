import type { KnowledgeLayer, StudyWeek } from '../types';

export const KNOWLEDGE_LAYERS: KnowledgeLayer[] = [
  {
    id: 'foundation',
    order: 1,
    badge: { zh: 'Layer 01 · 基础层', en: 'Layer 01 · Foundation' },
    title: {
      zh: '大模型原理与上下文工程（Context Engineering）',
      en: 'LLM Internals & Context Engineering'
    },
    shortTitle: { zh: '基础层 · 原理与上下文', en: 'LLM & Context Eng' },
    tagline: {
      zh: '决定你能否理解模型边界、精准控成本与延迟、并设计稳定可控的上下文窗口。',
      en: 'Master model mechanics, inference latency/cost levers, and deterministic context window engineering.'
    },
    interviewWeight: 22,
    accentColor: '#0f766e',
    coreTopics: [
      {
        name: { zh: 'Transformer 与推理机制', en: 'Transformer & Inference Mechanics' },
        summary: {
          zh: '自回归解码、Prefill vs Decode、KV Cache、GQA、RoPE 与 PagedAttention',
          en: 'Autoregressive decoding, Prefill vs Decode, KV Cache, GQA, RoPE & PagedAttention'
        },
        subskills: ['KV Cache', 'TTFT / TPOT', 'Prompt Caching', 'Speculative Decoding', 'FP8 / INT4']
      },
      {
        name: { zh: 'Context Engineering 上下文工程', en: 'Context Engineering' },
        summary: {
          zh: '系统指令分层、上下文预算分配、Lost-in-the-Middle 缓解与动态压缩',
          en: 'Instruction hierarchy, token budgeting, mitigating lost-in-the-middle & compaction'
        },
        subskills: ['Context Budgeting', 'Prefix Stability', 'Compaction', 'Few-shot Selection']
      },
      {
        name: { zh: '结构化输出与后训练选型', en: 'Structured Outputs & Post-Training' },
        summary: {
          zh: 'Constrained Decoding、JSON Schema 校验、LoRA/QLoRA、DPO 与 GRPO 权衡',
          en: 'Constrained decoding, schema enforcement, LoRA/QLoRA, DPO & GRPO trade-offs'
        },
        subskills: ['CFG / FSM', 'JSON Schema', 'LoRA / QLoRA', 'DPO / GRPO']
      }
    ],
    evaluationSignals: {
      zh: [
        '能用 Prefill/Decode 瓶颈和 KV Cache 显存公式量化推理成本，而不是只背概念',
        '区分 Prompt 技巧与系统级 Context Engineering，理解 Prefix Cache 命中率对成本的 5-10x 影响',
        '明确何时不该微调（优先 Context + RAG），以及何时需要 SFT / DPO / GRPO'
      ],
      en: [
        'Quantifies latency/memory via Prefill vs Decode bottlenecks and KV Cache math instead of buzzwords',
        'Distinguishes prompt tweaks from systematic Context Engineering and prefix cache hit optimization',
        'Justifies clearly when NOT to fine-tune versus when SFT, DPO, or GRPO is warranted'
      ]
    }
  },
  {
    id: 'knowledge',
    order: 2,
    badge: { zh: 'Layer 02 · 知识层', en: 'Layer 02 · Knowledge' },
    title: {
      zh: 'RAG（检索增强生成）与记忆系统',
      en: 'RAG & Agent Memory Systems'
    },
    shortTitle: { zh: '知识层 · RAG 与记忆', en: 'RAG & Memory' },
    tagline: {
      zh: '决定 AI 回答是否「有据可依、不胡说」，以及跨会话长期记住用户偏好与事实。',
      en: 'Ground responses in authoritative knowledge and maintain consistent short- and long-term memory.'
    },
    interviewWeight: 22,
    accentColor: '#1d4ed8',
    coreTopics: [
      {
        name: { zh: '文档解析与混合检索链路', en: 'Ingestion & Hybrid Retrieval Pipeline' },
        summary: {
          zh: '版面识别/表格解析、语义分块、BM25 + Dense 混合检索、RRF 融合与 Cross-Encoder 重排',
          en: 'Layout/table parsing, semantic chunking, BM25 + dense hybrid search, RRF & reranking'
        },
        subskills: ['Hybrid Search', 'RRF', 'Cross-Encoder Rerank', 'Contextual Retrieval']
      },
      {
        name: { zh: '查询增强、GraphRAG 与溯源', en: 'Query Enhancement, GraphRAG & Grounding' },
        summary: {
          zh: 'Query Rewrite、HyDE、多跳知识图谱检索、精准 Citation 与拒答机制',
          en: 'Query rewrite, HyDE, multi-hop graph retrieval, faithful citations & abstention'
        },
        subskills: ['Query Rewrite', 'HyDE', 'GraphRAG', 'Citation Grounding']
      },
      {
        name: { zh: '记忆系统与向量索引治理', en: 'Memory Architecture & Vector Indexing' },
        summary: {
          zh: '工作/情景/语义/程序记忆分层、记忆冲突消解、HNSW 调优与租户 ACL 权限过滤',
          en: 'Working/episodic/semantic/procedural memory, conflict resolution, HNSW & ACL filtering'
        },
        subskills: ['Episodic Memory', 'HNSW / IVF-PQ', 'Pre-filtering ACL', 'Memory Decay']
      }
    ],
    evaluationSignals: {
      zh: [
        '能按「解析 → 分块 → 召回 → 融合重排 → 生成溯源」逐环节定位 RAG 故障根因',
        '主动考虑文档权限 ACL（Pre-filtering）与数据增量同步，防止越权泄漏',
        '清楚区分静态知识检索（RAG）与动态个体记忆（Memory）的写入、更新和冲突消解策略'
      ],
      en: [
        'Debugs RAG systematically stage-by-stage: parsing → chunking → recall → rerank → grounding',
        'Proactively designs tenant/ACL pre-filtering and incremental index sync to prevent data leaks',
        'Differentiates static knowledge retrieval (RAG) from dynamic user memory with conflict resolution'
      ]
    }
  },
  {
    id: 'execution',
    order: 3,
    badge: { zh: 'Layer 03 · 执行层', en: 'Layer 03 · Execution' },
    title: {
      zh: 'Agent 编排、MCP 与 Skills 开发',
      en: 'Agent Orchestration, MCP & Skills'
    },
    shortTitle: { zh: '执行层 · Agent/MCP/Skills', en: 'Agents, MCP & Skills' },
    tagline: {
      zh: '决定 AI 能否从「聊天机器人」跃迁为可靠调用工具、协同完成复杂任务的执行引擎。',
      en: 'Turn LLMs from chatbots into reliable tool-using systems via orchestration, MCP, and composable Skills.'
    },
    interviewWeight: 22,
    accentColor: '#b45309',
    coreTopics: [
      {
        name: { zh: 'Agent 编排与状态机模式', en: 'Orchestration & State Machines' },
        summary: {
          zh: '确定性 Workflow vs ReAct、Plan-and-Execute、Multi-Agent Supervisor/Handoff 与防死循环',
          en: 'Deterministic workflows vs ReAct, Plan-and-Execute, Multi-Agent supervisor/handoff & loop guards'
        },
        subskills: ['State Graph', 'ReAct', 'Supervisor / Handoff', 'Checkpointing']
      },
      {
        name: { zh: 'MCP（Model Context Protocol）', en: 'Model Context Protocol (MCP)' },
        summary: {
          zh: 'Host/Client/Server 角色、Tools/Resources/Prompts 原语、stdio vs Streamable HTTP 与鉴权',
          en: 'Host/Client/Server architecture, Tools/Resources/Prompts, stdio vs Streamable HTTP & OAuth'
        },
        subskills: ['MCP Server', 'Streamable HTTP', 'JSON-RPC 2.0', 'Scoped Auth']
      },
      {
        name: { zh: 'Skills 架构与高可靠 Tool Use', en: 'Skills Architecture & Safe Tool Use' },
        summary: {
          zh: 'Progressive Disclosure 渐进式加载、幂等性设计、沙箱执行与 Human-in-the-Loop 审批',
          en: 'Progressive disclosure, idempotent tools, sandboxed execution & human-in-the-loop approvals'
        },
        subskills: ['Progressive Disclosure', 'SKILL.md', 'Idempotency', 'HITL Sandbox']
      }
    ],
    evaluationSignals: {
      zh: [
        '遵循「能用确定性 Workflow 解决就不盲目上多 Agent」，能清晰论证自由度与可靠性的权衡',
        '讲透 MCP 解决的 N×M 工具集成痛点，以及 Skills 如何通过渐进式披露缓解上下文膨胀',
        '对副作用工具具备生产级风控意识：幂等键、Schema 校验、沙箱隔离、人工确认与断点续跑'
      ],
      en: [
        'Follows "simplest orchestration that works" — justifies deterministic workflows vs autonomous loops',
        'Explains how MCP solves N×M integration and how Skills prevent context bloat via progressive disclosure',
        'Builds safe side-effecting tools: idempotency keys, schema guards, sandboxes, HITL, and checkpoints'
      ]
    }
  },
  {
    id: 'governance',
    order: 4,
    badge: { zh: 'Layer 04 · 工程化与治理层', en: 'Layer 04 · Governance' },
    title: {
      zh: '评测、可观测、安全与生产治理（上生产的分水岭）',
      en: 'Evals, Observability, Safety & Production Governance'
    },
    shortTitle: { zh: '治理层 · 评测与护栏', en: 'Evals & Governance' },
    tagline: {
      zh: '区分 Demo 玩家与生产级 Senior AI 工程师的核心分水岭：可度量、可追踪、可防御、可控成本。',
      en: 'The dividing line between prototypes and production: measurable quality, tracing, safety, and resilience.'
    },
    interviewWeight: 18,
    accentColor: '#be123c',
    coreTopics: [
      {
        name: { zh: 'Offline & Online 评测闭环', en: 'Offline & Online Evaluation Loops' },
        summary: {
          zh: 'Golden Dataset 构建、确定性指标 + LLM-as-a-Judge 校准、CI 回归门禁与线上 A/B',
          en: 'Golden datasets, deterministic assertions + calibrated LLM-as-a-Judge, CI gates & online A/B'
        },
        subskills: ['LLM-as-a-Judge', 'Golden Set', 'RAGAS / MRR', 'CI Eval Gate']
      },
      {
        name: { zh: '全链路可观测与成本治理', en: 'Observability & FinOps' },
        summary: {
          zh: 'OpenTelemetry Trace/Span、TTFT/Token 成本归因、Model Routing、语义缓存与降级熔断',
          en: 'OTel tracing, TTFT/token attribution, model routing, semantic caching & provider fallbacks'
        },
        subskills: ['OTel Traces', 'Model Routing', 'Semantic Cache', 'Circuit Breaker']
      },
      {
        name: { zh: '安全护栏与合规防御', en: 'Safety Guardrails & Defense-in-Depth' },
        summary: {
          zh: 'Direct/Indirect Prompt Injection 防御、PII 脱敏、权限隔离与输出格式/合规校验',
          en: 'Direct/indirect prompt injection defense, PII redaction, least-privilege & output validation'
        },
        subskills: ['Indirect Injection', 'PII Redaction', 'Guardrails', 'Least Privilege']
      }
    ],
    evaluationSignals: {
      zh: [
        '改 Prompt 或换模型前先谈评测集与回归基准，能设计防偏见的 LLM-as-a-Judge Rubric',
        '深刻理解间接提示词注入（Indirect Prompt Injection）为何是 Agent 生产环境的头号威胁',
        '具备清晰的生产 SLA 视角：P95 TTFT、每请求成本、降级路由与 Trace 排障闭环'
      ],
      en: [
        'Never ships prompt or model changes without golden datasets and calibrated judge rubrics',
        'Understands why indirect prompt injection + tool access is the #1 Agent security risk',
        'Thinks in production SLAs: P95 TTFT, cost per resolved task, fallback chains, and trace debugging'
      ]
    }
  },
  {
    id: 'swe',
    order: 5,
    badge: { zh: 'Layer 05 · 核心软件工程底座', en: 'Layer 05 · Core SWE' },
    title: {
      zh: 'Python / TypeScript、API 设计、数据库与前后端流式交互',
      en: 'Python / TypeScript, API Design, Databases & Streaming UI'
    },
    shortTitle: { zh: '工程底座 · 全栈软件工程', en: 'Core SWE & Full-Stack' },
    tagline: {
      zh: 'AI 工程师本质仍是高水平软件工程师：高并发异步、契约 API、混合存储与丝滑流式交互缺一不可。',
      en: 'Great AI engineers are great software engineers first: async concurrency, clean APIs, databases, and streaming UX.'
    },
    interviewWeight: 16,
    accentColor: '#4338ca',
    coreTopics: [
      {
        name: { zh: 'Python & TypeScript 生产编码', en: 'Production Python & TypeScript' },
        summary: {
          zh: 'asyncio 并发控制、FastAPI + Pydantic v2、TypeScript 严格类型与 Zod 运行时契约',
          en: 'asyncio concurrency control, FastAPI + Pydantic v2, strict TypeScript & Zod runtime contracts'
        },
        subskills: ['Python asyncio', 'FastAPI / Pydantic', 'TypeScript / Zod', 'Backpressure']
      },
      {
        name: { zh: 'API 设计与混合数据存储', en: 'API Design & Hybrid Storage' },
        summary: {
          zh: 'SSE vs WebSocket 流式协议、幂等性与限流、PostgreSQL + pgvector + Redis 混合存储',
          en: 'SSE vs WebSocket streaming, idempotency, rate limits, PostgreSQL + pgvector + Redis'
        },
        subskills: ['SSE Streaming', 'Idempotency Key', 'PostgreSQL + pgvector', 'Redis Cache']
      },
      {
        name: { zh: '前后端 AI 交互体验工程', en: 'AI Frontend & Streaming Interaction' },
        summary: {
          zh: '流式 Markdown/代码增量渲染、Tool 状态卡片、AbortController 中断与乐观更新',
          en: 'Incremental Markdown/code streaming, tool-state timelines, AbortController & optimistic UI'
        },
        subskills: ['Streaming Markdown', 'AbortController', 'Tool Timeline UI', 'Reconnect Resume']
      }
    ],
    evaluationSignals: {
      zh: [
        '现场手撕代码能写出无阻塞的异步并发、优雅取消、超时与退避重试逻辑',
        '讲得清 SSE 为何在单向流式生成场景优于 WebSocket，以及如何处理断线续传和背压',
        '能用一套 PostgreSQL + pgvector + Redis 撑起早期到中等规模 AI 生产系统，避免过度堆组件'
      ],
      en: [
        'Writes clean non-blocking async concurrency, timeouts, cancellation, and backoff retries in live coding',
        'Explains why SSE beats WebSockets for unidirectional token streaming plus reconnect & backpressure',
        'Designs pragmatic storage with PostgreSQL + pgvector + Redis before introducing extra distributed infra'
      ]
    }
  }
];

export const STUDY_PLAN: StudyWeek[] = [
  {
    week: 1,
    title: { zh: '第 1 周：大模型推理机制与 Context Engineering', en: 'Week 1: LLM Internals & Context Engineering' },
    goal: {
      zh: '建立对 KV Cache、延迟/成本模型、上下文治理与结构化输出的量化直觉。',
      en: 'Build quantitative intuition for KV Cache, latency/cost levers, context design, and structured outputs.'
    },
    tasks: [
      { id: 'w1-1', layerId: 'foundation', text: { zh: '精读 KV Cache、PagedAttention 与 Prompt Caching 原理，能手算显存占用', en: 'Master KV Cache, PagedAttention & Prompt Caching; practice memory math' } },
      { id: 'w1-2', layerId: 'foundation', text: { zh: '梳理 Context Engineering 架构：Prefix 稳定性、上下文压缩与预算分配', en: 'Map Context Engineering: prefix stability, compaction & token budgets' } },
      { id: 'w1-3', layerId: 'foundation', text: { zh: '对比 Structured Output 三种方案，并理清 RAG / LoRA / DPO / GRPO 选型边界', en: 'Compare Structured Output modes and RAG vs LoRA / DPO / GRPO boundaries' } },
      { id: 'w1-4', layerId: 'foundation', text: { zh: '完成基础层笔试自测并达到 100% 正确率', en: 'Complete Foundation layer written quiz at 100% accuracy' } }
    ]
  },
  {
    week: 2,
    title: { zh: '第 2 周：生产级 Hybrid RAG 与 Agent 记忆系统', en: 'Week 2: Production Hybrid RAG & Memory' },
    goal: {
      zh: '能够独立白板设计端到端多租户 RAG 架构与分层记忆系统，并能逐层排障。',
      en: 'Whiteboard an end-to-end multi-tenant RAG + tiered memory system and debug failures systematically.'
    },
    tasks: [
      { id: 'w2-1', layerId: 'knowledge', text: { zh: '画出一张完整 Hybrid RAG 架构图：解析 → 分块 → BM25+Vector → RRF → Rerank', en: 'Draw full Hybrid RAG pipeline: parsing → chunking → BM25+Vector → RRF → Rerank' } },
      { id: 'w2-2', layerId: 'knowledge', text: { zh: '掌握 RAG 排障清单（Recall 不足 vs Context 噪声 vs 忠实度幻觉）与 GraphRAG 边界', en: 'Master RAG failure triage (recall vs noise vs grounding) and GraphRAG trade-offs' } },
      { id: 'w2-3', layerId: 'knowledge', text: { zh: '设计 Agent 四层记忆模型与 HNSW + ACL Pre-filtering 租户隔离方案', en: 'Design 4-tier Agent memory and HNSW + ACL pre-filtering tenant isolation' } },
      { id: 'w2-4', layerId: 'knowledge', text: { zh: '精读企业级 RAG 平台面经，用闪卡复述核心追问', en: 'Study Enterprise RAG interview debrief and drill flashcards' } }
    ]
  },
  {
    week: 3,
    title: { zh: '第 3 周：Agent 编排、MCP 与 Skills 生态实战', en: 'Week 3: Agent Orchestration, MCP & Skills' },
    goal: {
      zh: '打通从单 Agent 工具调用到 MCP 标准协议、Skills 渐进式披露与多 Agent 状态机的系统设计。',
      en: 'Master tool execution, MCP protocol internals, Skills progressive disclosure, and stateful multi-agent systems.'
    },
    tasks: [
      { id: 'w3-1', layerId: 'execution', text: { zh: '对比确定性 Workflow、ReAct、Plan-and-Execute 与 Multi-Agent Handoff 适用场景', en: 'Compare deterministic workflows, ReAct, Plan-and-Execute & Multi-Agent handoffs' } },
      { id: 'w3-2', layerId: 'execution', text: { zh: '讲透 MCP Host/Client/Server 协议、Streamable HTTP 与 Skills 渐进式披露机制', en: 'Explain MCP Host/Client/Server, Streamable HTTP & Skills progressive disclosure' } },
      { id: 'w3-3', layerId: 'execution', text: { zh: '整理副作用工具风控清单：幂等性、HITL 审批、沙箱与 Checkpointing 断点续跑', en: 'Prepare tool safety checklist: idempotency, HITL, sandboxing & checkpointing' } },
      { id: 'w3-4', layerId: 'execution', text: { zh: '完成执行层笔试模拟题并复盘大厂 Agent 平台面经', en: 'Finish Execution layer quiz and review Big Tech Agent platform debrief' } }
    ]
  },
  {
    week: 4,
    title: { zh: '第 4 周：评测治理（生产分水岭）+ 全栈手撕冲刺', en: 'Week 4: Evals, Governance & Core SWE Coding' },
    goal: {
      zh: '用 Evals、Observability、Guardrails 拉开候选人差距，并稳拿 Python/TS 异步流式编码题。',
      en: 'Differentiate with Evals, Observability & Guardrails while acing async Python/TS coding rounds.'
    },
    tasks: [
      { id: 'w4-1', layerId: 'governance', text: { zh: '构建端到端 Eval 闭环思路：Golden Set + LLM-as-a-Judge 校准 + CI 门禁 + 线上漂移监控', en: 'Design full eval loop: golden set + calibrated LLM-as-a-Judge + CI gates + drift alerts' } },
      { id: 'w4-2', layerId: 'governance', text: { zh: '梳理 Indirect Prompt Injection 纵深防御与 Multi-Provider 降级/语义缓存治理方案', en: 'Prepare indirect prompt injection defense-in-depth & fallback/semantic cache architecture' } },
      { id: 'w4-3', layerId: 'swe', text: { zh: '手撕两道高频代码题：Python asyncio 并发聚合限流 + 带退避重试/熔断的 LLM Gateway', en: 'Code from scratch: Python asyncio fan-out with semaphore + resilient LLM gateway' } },
      { id: 'w4-4', layerId: 'swe', text: { zh: '打通 SSE 流式协议、PostgreSQL+pgvector 索引设计与前端流式 Markdown/中断交互', en: 'Review SSE streaming, PostgreSQL+pgvector schema & frontend streaming UX/AbortController' } }
    ]
  }
];

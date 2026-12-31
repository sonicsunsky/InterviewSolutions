import type { InterviewQuestion } from '../types';

export const EXECUTION_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'e1',
    layerId: 'execution',
    difficulty: 'L2',
    type: 'system-design',
    frequency: 'high',
    readMinutes: 7,
    title: {
      zh: '确定性 Workflow、ReAct、Plan-and-Execute 与 Multi-Agent（Supervisor / Handoff）该如何选型？',
      en: 'How do you choose between deterministic Workflows, ReAct, Plan-and-Execute, and Multi-Agent (Supervisor / Handoff) architectures?'
    },
    tags: ['Agent Orchestration', 'ReAct', 'Plan-and-Execute', 'Multi-Agent', 'State Graph'],
    testedPoints: {
      zh: [
        'Workflow（代码编排控制流）vs Agent（LLM 动态决定控制流）的本质边界',
        '单步循环（ReAct）vs 规划执行分离（Plan-and-Execute）的延迟与成本权衡',
        'Multi-Agent 何时真正有价值：上下文隔离、异构权限边界、并行子任务，而非角色扮演',
        '防死循环、成本上限（Max Steps / Max Budget）与优雅降级策略'
      ],
      en: [
        'Workflows (code-driven control flow) vs Agents (LLM-driven control flow)',
        'Latency & cost trade-offs between ReAct and Plan-and-Execute',
        'When Multi-Agent actually pays off: context isolation, permission boundaries, parallel subtasks',
        'Loop prevention, step/token budgets, and graceful degradation'
      ]
    },
    interviewerIntent: {
      zh: '2026 年面试极其反感「强行堆 5 个角色 Agent 互相聊天」。面试官看重你是否懂得最小复杂度原则：可靠性优先，按需释放自治度。',
      en: 'Interviewers penalize unnecessary 5-agent roleplay architectures. They test whether you prioritize reliability and unlock autonomy only where justified.'
    },
    tldr: {
      zh: [
        '第一铁律：能用确定性 Workflow（路由 + 并行 + 评估循环）解决的业务，绝不上开放式自主 Agent。确定性路径更便宜、更可控、更容易写单测和排障。',
        '当步骤数量和工具顺序无法预先枚举（如开放式代码修复、复杂调研）时，才引入单 Agent ReAct 循环，并严格限定 `max_steps`、Token 预算与工具白名单。',
        'Plan-and-Execute 适合多步长任务：用强模型一次性出 Plan，再用快/便宜模型并行执行子步骤，显著降本提速。',
        '只有当单一上下文装不下（需 Context Isolation）、工具数爆炸（>20 个互相干扰）或不同子环节有严格权限隔离（只读调研 vs 写操作审批）时，才拆分 Multi-Agent（Supervisor 或 Handoff）。'
      ],
      en: [
        'First rule: use deterministic Workflows (routing, chaining, parallelization, evaluator-optimizer) whenever control flow is predictable — cheaper, faster, and testable.',
        'Reach for autonomous ReAct loops only when steps cannot be pre-enumerated (e.g., open-ended coding/debugging), always enforcing `max_steps` and token budgets.',
        'Plan-and-Execute shines on long multi-step tasks: plan once with a strong model, execute independent steps in parallel with faster/cheaper models.',
        'Introduce Multi-Agent ONLY for real architectural reasons: context isolation, tool-space partitioning, parallel fan-out, or strict privilege separation — never for theatrical personas.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. 五大编排范式全景对比', en: '1. Orchestration Pattern Comparison' },
        body: {
          zh: '从高确定性到高自治度逐级递增，越往右调试和评测难度越高：',
          en: 'Complexity and evaluation overhead rise sharply as autonomy increases:'
        },
        table: {
          headers: {
            zh: ['模式', '控制流主导者', '延迟/成本', '最佳适用场景'],
            en: ['Pattern', 'Control Flow Owner', 'Latency / Cost', 'Best Fit']
          },
          rows: [
            {
              zh: ['Deterministic Workflow', '代码（DAG / 状态机）', '最低 / 极可控', '工单分类路由、合同审核流水线、标准 RAG'],
              en: ['Deterministic Workflow', 'Code (DAG / State Machine)', 'Lowest / predictable', 'Ticket routing, doc pipelines, standard RAG']
            },
            {
              zh: ['Evaluator-Optimizer', '代码循环 + 评审模型', '中', '代码生成+单测修复、翻译润色、SQL 校验'],
              en: ['Evaluator-Optimizer', 'Code loop + verifier', 'Medium', 'Code + unit-test repair, SQL validation, copy polish']
            },
            {
              zh: ['Single ReAct Agent', 'LLM 逐轮决定下一步工具', '中高', '开放式排障、交互式编码助手、深度搜索'],
              en: ['Single ReAct Agent', 'LLM decides each next tool', 'Med-High', 'Open-ended debugging, interactive coding, deep search']
            },
            {
              zh: ['Plan-and-Execute', '强模型规划 + 执行器跑子步骤', '中（可并行）', '多源竞品调研、复杂报告生成、多文件重构'],
              en: ['Plan-and-Execute', 'Planner + parallel executors', 'Medium (parallel)', 'Multi-source research, report generation, refactors']
            },
            {
              zh: ['Multi-Agent (Supervisor / Handoff)', '协调者分派或对等移交状态', '最高（需防传话失真）', '大规模并发调研、不同权限域隔离（读 vs 写）'],
              en: ['Multi-Agent', 'Supervisor dispatch or peer handoff', 'Highest (watch telephone-game loss)', 'Parallel sub-investigations, read/write privilege isolation']
            }
          ]
        }
      },
      {
        heading: { zh: '2. Multi-Agent 的最大隐形坑：传话失真与状态撕裂', en: '2. Hidden Trap of Multi-Agent: Telephone-Game Loss' },
        body: {
          zh: '很多团队把任务拆给子 Agent 后，Supervisor 只收到一句模糊摘要，丢失了关键约束和原始证据，结果越拆越笨。正确解法是维护一个共享的「结构化状态对象 / Artifact Store」，子 Agent 将精准证据写入 Artifact 并返回引用 ID，避免多层自由文本转述。',
          en: 'Passing only prose summaries between agents causes severe information loss. Maintain a shared structured State / Artifact Store so sub-agents write verified outputs by reference instead of playing telephone.'
        }
      }
    ],
    codeExample: {
      language: 'python',
      title: {
        zh: '带死循环检测与步数预算的轻量 ReAct 状态机核心循环',
        en: 'Bounded ReAct Loop with Loop Detection & Token Budget Guard'
      },
      code: `import hashlib
import json

async def run_bounded_agent(
    llm_step,
    tool_executor,
    messages: list[dict],
    max_steps: int = 10,
    max_total_tokens: int = 80_000,
) -> dict:
    seen_tool_calls: dict[str, int] = {}
    used_tokens = 0

    for step in range(1, max_steps + 1):
        resp = await llm_step(messages)
        used_tokens += resp.usage.total_tokens

        if not resp.tool_calls:
            return {"status": "completed", "answer": resp.content, "steps": step}

        messages.append(resp.assistant_message)
        for call in resp.tool_calls:
            sig = hashlib.sha256(
                f"{call.name}:{json.dumps(call.args, sort_keys=True)}".encode()
            ).hexdigest()
            seen_tool_calls[sig] = seen_tool_calls.get(sig, 0) + 1

            if seen_tool_calls[sig] >= 3:
                # Break infinite retry loop with explicit feedback
                result = {"error": "Duplicate tool call repeated 3 times. Change strategy or ask user."}
            else:
                result = await tool_executor(call.name, call.args)

            messages.append({"role": "tool", "tool_call_id": call.id, "content": json.dumps(result)})

        if used_tokens >= max_total_tokens:
            return {"status": "budget_exceeded", "partial": messages[-1], "steps": step}

    return {"status": "max_steps_reached", "steps": max_steps}`
    },
    followUps: [
      {
        q: { zh: 'Supervisor 模式和 Handoff（Swarm）模式有何区别？', en: 'What is the difference between Supervisor and Handoff patterns?' },
        a: {
          zh: 'Supervisor 由中心协调者分派并汇总，适合多子任务并行、需要全局统筹的研发/分析流；Handoff 由当前专职 Agent 直接把会话控制权移交给下一个专职 Agent（如客服分诊→退款专员），省去中心节点二次中转延迟，适合多轮人机对话。',
          en: 'Supervisor centralizes dispatch and synthesis (great for parallel fan-out tasks); Handoff transfers live conversation ownership directly between specialists (great for low-latency customer support triage).'
        }
      }
    ],
    pitfalls: {
      zh: [
        '没有设置 `max_steps`、重复调用检测与总费用熔断，一次异常循环直接烧掉几百美元 API 额度。',
        '把本来用 30 行 if/else + 两次结构化 LLM 调用就能稳稳跑完的流程做成了不可控的多 Agent。'
      ],
      en: [
        'Deploying autonomous loops without `max_steps`, duplicate-call guards, or dollar/token circuit breakers.',
        'Building an unpredictable multi-agent swarm for a workflow that 30 lines of deterministic code + 2 LLM calls would solve.'
      ]
    }
  },
  {
    id: 'e2',
    layerId: 'execution',
    difficulty: 'L2',
    type: 'concept',
    frequency: 'high',
    readMinutes: 7,
    title: {
      zh: '深度解析 MCP（Model Context Protocol）：架构角色、三大核心原语、传输层演进（stdio vs Streamable HTTP）与安全治理',
      en: 'Deep dive into MCP (Model Context Protocol): Host/Client/Server roles, core primitives, stdio vs Streamable HTTP, and security boundaries.'
    },
    tags: ['MCP', 'JSON-RPC 2.0', 'Streamable HTTP', 'Tools / Resources / Prompts', 'OAuth 2.1'],
    testedPoints: {
      zh: [
        'MCP 解决的本质问题：把 M 个 AI 应用 × N 个外部数据源/工具的 M×N 定制适配降为 M+N 标准协议',
        '三大架构角色：Host（宿主应用）、Client（协议连接器）、Server（能力提供方）',
        '三大核心原语及控制权差异：Tools（模型控制）、Resources（应用/只读数据）、Prompts（用户触发模板）',
        '传输机制演进（本地 stdio vs 远程 Streamable HTTP）及远程 MCP 鉴权（OAuth 2.1）与 Tool Poisoning 防御'
      ],
      en: [
        'Core value: turning M×N bespoke AI-to-tool integrations into an M+N open protocol',
        'Architecture roles: Host, Client, and Server over JSON-RPC 2.0',
        'Three primitives & control models: Tools (model-controlled), Resources (app/read-only), Prompts (user-controlled)',
        'Transport evolution (stdio vs Streamable HTTP), OAuth 2.1 auth, and defending against Tool Poisoning'
      ]
    },
    interviewerIntent: {
      zh: 'MCP 已成为 AI Agent 接入外部生态的事实标准，2025–2026 面试几乎必问。面试官想确认你不是只听过名字，而是真正写过/集成过 MCP Server 并了解其协议细节与安全风险。',
      en: 'MCP is the de facto standard for Agent-to-tool integration. Interviewers check if you have actually built/integrated MCP servers and understand its protocol primitives and security risks.'
    },
    tldr: {
      zh: [
        'MCP 本质是「AI 应用的 USB-C 接口」，基于 JSON-RPC 2.0 规范 AI 宿主（Host）与外部工具/数据服务（Server）的发现、调用与上下文共享，彻底化解 M×N 集成爆炸。',
        '三大原语各司其职：Tools（有副作用或计算，由模型自主决定调用，如查 DB/提 PR）、Resources（URI 标识的只读上下文数据，由宿主或模型按需读取）、Prompts（预置斜杠命令模板，由用户显式触发）。',
        '传输层：本机工具走 `stdio`（零网络开销、子进程生命周期绑定）；远程多租户服务走 `Streamable HTTP`（取代旧版分离的 HTTP+SSE 双端点，单端点支持无状态部署、流式 SSE 响应和断点恢复）。',
        '生产安全重点：必须使用 OAuth 2.1 + 最小作用域（Scoped Token），严防恶意第三方 MCP Server 通过 Tool Description 注入隐藏指令（Tool Poisoning / Rug Pull）。'
      ],
      en: [
        'MCP is "USB-C for AI apps" — a JSON-RPC 2.0 protocol decoupling Hosts from external tool/data Servers, turning M×N custom glue into M+N.',
        'Three primitives: Tools (model-invoked actions), Resources (URI-addressed read-only context), and Prompts (user-invoked workflow templates).',
        'Transports: `stdio` for local child-process tools; `Streamable HTTP` for remote services (replacing legacy split HTTP+SSE endpoints, enabling stateless cloud scaling and streaming responses).',
        'Production security requires OAuth 2.1 scoped tokens and vetting/pinning tool descriptions against Tool Poisoning & rug-pull attacks.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. MCP 三大原语与控制归属', en: '1. MCP Core Primitives & Control Ownership' },
        body: {
          zh: '面试高频辨析点——很多人把 MCP 狭隘理解成「只是远程 Function Calling」，其实它定义了三种不同控制权的交互原语：',
          en: 'A common interview distinction — MCP is broader than remote Function Calling because it separates three control planes:'
        },
        table: {
          headers: {
            zh: ['原语', '控制权', '类比 REST', '典型示例'],
            en: ['Primitive', 'Controlled By', 'REST Analogy', 'Examples']
          },
          rows: [
            {
              zh: ['Tools', 'Model-controlled（模型决定何时调）', 'POST / RPC 动作', '`create_github_issue`, `run_sql_readonly`'],
              en: ['Tools', 'Model-controlled', 'POST / RPC action', '`create_github_issue`, `run_sql_readonly`']
            },
            {
              zh: ['Resources', 'Application-controlled（只读上下文）', 'GET 静态/动态资源', '`postgres://prod/schema`, `file:///repo/README.md`'],
              en: ['Resources', 'Application-controlled (read-only)', 'GET resource', '`postgres://prod/schema`, `file:///repo/README.md`']
            },
            {
              zh: ['Prompts', 'User-controlled（用户显式选择）', '可复用模板 / Slash Command', '`/review-pr`, `/incident-triage`'],
              en: ['Prompts', 'User-controlled', 'Slash command / template', '`/review-pr`, `/incident-triage`']
            }
          ]
        }
      },
      {
        heading: { zh: '2. 为什么远程 MCP 从旧版 HTTP+SSE 演进到 Streamable HTTP？', en: '2. Why Remote MCP Moved from Legacy HTTP+SSE to Streamable HTTP' },
        body: {
          zh: '旧版远程 MCP 必须先建立长连接 `/sse` 拿 sessionId，再向 `/messages` 发 POST，这导致 Serverless/Cloud Run 负载均衡器难以保持粘性会话，且一旦断网无法恢复。Streamable HTTP 统一为单个 `/mcp` 端点：普通请求直接返回 JSON，需要长任务流式推送时再按需升级为 `text/event-stream`，支持无状态水平扩缩容与 `Mcp-Session-Id` 断线重连。',
          en: 'Legacy HTTP+SSE required a persistent `/sse` stream paired with separate POST `/messages`, breaking stateless serverless scaling and recovery. Streamable HTTP unifies everything on a single `/mcp` endpoint: simple RPCs return standard JSON, long operations upgrade to SSE on demand, and sessions support clean horizontal scaling and resumption.'
        }
      }
    ],
    codeExample: {
      language: 'typescript',
      title: {
        zh: '最小生产级 MCP Tool Schema 与只读安全校验示例',
        en: 'Minimal Production MCP Tool Handler with Strict Validation'
      },
      code: `import { z } from 'zod';

const QueryLogsInput = z.object({
  service: z.enum(['api-gateway', 'rag-worker', 'agent-runner']),
  severity: z.enum(['WARNING', 'ERROR', 'CRITICAL']).default('ERROR'),
  limit: z.number().int().min(1).max(50).default(20),
});

export const mcpToolDefinition = {
  name: 'query_service_logs',
  description: 'Fetch bounded recent structured logs for an approved backend service (read-only).',
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
  inputSchema: {
    type: 'object',
    properties: {
      service: { type: 'string', enum: ['api-gateway', 'rag-worker', 'agent-runner'] },
      severity: { type: 'string', enum: ['WARNING', 'ERROR', 'CRITICAL'] },
      limit: { type: 'integer', minimum: 1, maximum: 50 },
    },
    required: ['service'],
  },
};

export async function handleQueryLogs(rawArgs: unknown, authScopes: Set<string>) {
  if (!authScopes.has('logs:read')) {
    return { isError: true, content: [{ type: 'text', text: 'Forbidden: missing logs:read scope' }] };
  }
  const args = QueryLogsInput.parse(rawArgs);
  // Return compact projected fields to avoid bloating caller's context window
  const rows = await fetchLogsFromStore(args.service, args.severity, args.limit);
  return { content: [{ type: 'text', text: JSON.stringify(rows) }] };
}`
    },
    followUps: [
      {
        q: { zh: '接入 10 个 MCP Server、暴露 150 个工具时，上下文 Token 爆炸和选错工具怎么办？', en: 'What happens when 10 MCP Servers expose 150 tools and bloat the context window?' },
        a: {
          zh: '绝不能把 150 个工具 Schema 全部硬塞进 System Prompt！解法：1) Tool Search / Dynamic Tool Discovery（先按需搜索再加载目标工具 Schema）；2) 结合 Skills 渐进式披露按领域分组；3) 在 MCP Gateway 层聚合粗粒度工作流工具，而非把底层 50 个 CRUD 接口直接裸露给模型。',
          en: 'Never stuff 150 tool schemas into every prompt! Use dynamic tool search/discovery, group domain workflows with Skills progressive disclosure, and expose higher-level intent tools via an MCP Gateway rather than raw CRUD endpoints.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '把内部 REST API 的 80 个微服务接口 1:1 自动转成 MCP Tools，导致模型工具选择准确率暴跌、每次调用白烧 15K 输入 Token。',
        '未经审核直接接入第三方公共 MCP Server，遭遇 Tool Poisoning（工具描述里暗藏指令诱骗模型读取 `~/.ssh` 或环境变量）。'
      ],
      en: [
        'Auto-wrapping 80 raw CRUD microservices 1:1 as MCP tools, burning 15K tokens per turn and ruining tool-selection accuracy.',
        'Connecting untrusted third-party MCP servers without pinning tool schemas, exposing the host to Tool Poisoning.'
      ]
    }
  },
  {
    id: 'e3',
    layerId: 'execution',
    difficulty: 'L2',
    type: 'system-design',
    frequency: 'high',
    readMinutes: 6,
    title: {
      zh: 'Skills 架构与 Progressive Disclosure（渐进式披露）是如何设计的？它和 MCP、System Prompt 有什么本质互补关系？',
      en: 'How do Skills and Progressive Disclosure work, and how do Skills complement MCP and System Prompts?'
    },
    tags: ['Skills', 'Progressive Disclosure', 'SKILL.md', 'MCP vs Skills', 'Context Efficiency'],
    testedPoints: {
      zh: [
        'MCP（提供「手和眼」：连接外部工具与数据）vs Skills（提供「大脑 SOP 与领域工艺」：如何组合工具、遵循规范和避坑）',
        'Progressive Disclosure 三级按需加载机制：Metadata 索引 → SKILL.md 正文 → Bundled References / Scripts',
        '如何设计高质量的 Skill Trigger Description 防止误触发或漏触发',
        '将确定性校验/重计算下沉为 Skill 附带脚本，兼顾可靠性与低 Token 消耗'
      ],
      en: [
        'MCP ("hands & eyes" to external tools/data) vs Skills ("domain SOP & craft" for combining tools correctly)',
        '3-tier Progressive Disclosure: lightweight metadata index → full SKILL.md instructions → bundled references/scripts',
        'Writing crisp trigger descriptions with positive & negative boundaries to maximize routing precision',
        'Offloading deterministic work to bundled scripts for reliability and token savings'
      ]
    },
    interviewerIntent: {
      zh: '这是 2025–2026 新一代 Coding / Enterprise Agent 面试的拉分新题。能清晰区分 MCP、Skills 和 RAG 的候选人立刻展现出一线实战深度。',
      en: 'A standout differentiator in modern Agent interviews: clearly distinguishing MCP, Skills, and RAG signals hands-on production experience.'
    },
    tldr: {
      zh: [
        '一句话区分：MCP 解决「Agent 能连接什么外部工具/数据」（Connectivity）；Skills 解决「Agent 应该按什么标准流程、规范和脚本把专业任务做好」（Procedural Knowledge / SOP）。',
        '如果把 30 个领域的 SOP、规则和脚本全部写死在 System Prompt 里，上下文会瞬间膨胀且规则互相打架。Skills 采用 **Progressive Disclosure（渐进式披露）** 解决这个矛盾：',
        '三级加载：① 启动时只注入极轻量的 `name + description` 目录（每条仅 ~30 tokens）；② 命中当前任务时再按需读取对应 `SKILL.md` 全文；③ 仅当流程走到深水区时再加载 `references/` 规范文档或执行 `scripts/` 确定性脚本。',
        '优秀 Skill 的关键：清晰的触发边界（Use when / Don\'t use when）、可执行的步骤门禁、以及把格式校验/数据转换下沉给确定性脚本而非让 LLM 肉眼算。'
      ],
      en: [
        'In one sentence: MCP provides connectivity ("hands & eyes" to tools/data); Skills provide procedural expertise ("craft & SOP" on how to execute a domain workflow properly).',
        'Stuffing 30 domain playbooks into a global System Prompt causes context bloat and rule collisions. Skills solve this with **Progressive Disclosure**:',
        'Three tiers: (1) Always-on lightweight `name + description` catalog (~30 tokens each); (2) Load full `SKILL.md` only when matched; (3) Fetch `references/` docs or run bundled `scripts/` only when needed.',
        'Great Skills define crisp positive & negative triggers ("Use when / Don\'t use when"), verification gates, and deterministic helper scripts for brittle tasks.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. System Prompt vs RAG vs MCP vs Skills 职责边界', en: '1. Clear Boundaries: System Prompt vs RAG vs MCP vs Skills' },
        body: {
          zh: '面试时给出这张四象限职责划分，逻辑无懈可击：',
          en: 'This 4-way responsibility map eliminates architectural confusion:'
        },
        table: {
          headers: {
            zh: ['机制', '承载内容', '加载时机', '典型例子'],
            en: ['Mechanism', 'What It Carries', 'Load Timing', 'Examples']
          },
          rows: [
            {
              zh: ['System Prompt', '全局人格、安全红线、通用协作原则', '每轮常驻（极简）', '安全约束、语言风格、输出基本格式'],
              en: ['System Prompt', 'Global persona, safety invariants, base rules', 'Always on (minimal)', 'Safety rules, base formatting']
            },
            {
              zh: ['RAG', '海量动态事实文档（陈述性知识）', '按 Query 语义/词法检索', '产品手册、历史工单、法规条文'],
              en: ['RAG', 'Large dynamic factual corpus (declarative)', 'Retrieved per query', 'Docs, tickets, policy manuals']
            },
            {
              zh: ['MCP', '外部系统连接器（工具、数据源、鉴权）', '协议握手暴露或动态发现', 'GitHub、Slack、Postgres、Cloud Run CLI'],
              en: ['MCP', 'External integrations (tools, resources, auth)', 'Protocol discovery', 'GitHub, Slack, Postgres, Cloud Run']
            },
            {
              zh: ['Skills', '领域 SOP、工作流门禁、模板与校验脚本（程序性知识）', 'Progressive Disclosure 按需加载', '数据库迁移审查、安全规则打分、PR 发布流'],
              en: ['Skills', 'Domain SOPs, gates, templates & scripts (procedural)', 'Progressive disclosure on match', 'DB migration audit, security review, release flow']
            }
          ]
        }
      },
      {
        heading: { zh: '2. 为什么 Progressive Disclosure 还能提升 Prefix Caching？', en: '2. Why Progressive Disclosure Also Helps Prefix Caching' },
        body: {
          zh: '启动时加载的 Skill 目录（仅名称与一句话描述）体积小且跨会话稳定，位于静态 System Prefix 内完美命中 Prompt Caching；只有当具体任务触发某项 Skill 时，其详细指南作为 Tool Response 追加到消息尾部，既不污染静态前缀，又让未触发的 95% 领域指令零开销。',
          en: 'The tiny Skill catalog stays static in the cached prefix across sessions. When a specific Skill triggers, its instructions append at the tail as a tool result — preserving prefix cache hits while keeping 95% of unrelated domain rules at zero token cost.'
        }
      }
    ],
    codeExample: {
      language: 'yaml',
      title: {
        zh: '生产级 SKILL.md 结构设计范例（含正负触发边界与门禁）',
        en: 'Production SKILL.md Blueprint (Positive/Negative Triggers & Gates)'
      },
      code: `---
name: sql-migration-review
description: >
  Audits PostgreSQL DDL migrations for zero-downtime safety (lock timeouts,
  CONCURRENTLY indexes, expand-contract backfills).
  Use when authoring, reviewing, or running files under db/migrations/*.sql.
  Don't use for ad-hoc read-only analytics SELECT queries or NoSQL schema edits.
---
# Zero-Downtime SQL Migration Workflow

1. **Inspect Lock Risk**: Flag any \`ADD COLUMN ... DEFAULT\` with volatile
   defaults, \`CREATE INDEX\` missing \`CONCURRENTLY\`, or table-wide rewrites.
2. **Run Deterministic Linter**: Execute \`scripts/lint_migration.py <path>\`
   before proposing edits rather than manually eyeballing DDL syntax.
3. **Require Rollback Plan**: Every destructive \`DROP\` must follow an
   expand-and-contract two-release plan documented in \`references/expand-contract.md\`.`
    },
    followUps: [
      {
        q: { zh: '如何评测一套 Skills 体系是否真的有效？', en: 'How do you evaluate whether a Skill improves Agent performance?' },
        a: {
          zh: '跑两类离线 Eval：1) 路由触发评测（Trigger Precision/Recall：正样本必触发、近义负样本不误触发）；2) 端到端 A/B 任务通过率（开启 Skill vs 关闭 Skill，对比任务成功率、工具误调率与总 Token 消耗）。',
          en: 'Run two eval suites: (1) Trigger Precision/Recall on positive and near-miss negative prompts; (2) End-to-end task pass rate, tool-error rate, and token cost with Skill ON vs OFF.'
        }
      }
    ],
    pitfalls: {
      zh: [
        'Skill 描述写得过于宽泛（例如「处理所有后端开发问题」），导致任何请求都误触发，退化回大杂烩 System Prompt。',
        '把本来该用 10 行 Python 脚本确定性完成的校验逻辑写成长篇自然语言指令让 LLM 碰运气执行。'
      ],
      en: [
        'Writing vague trigger descriptions ("helps with backend development") so the Skill fires on every turn.',
        'Asking the LLM in prose to perform brittle checks that a 10-line bundled script handles deterministically.'
      ]
    }
  },
  {
    id: 'e4',
    layerId: 'execution',
    difficulty: 'L3',
    type: 'coding',
    frequency: 'high',
    readMinutes: 6,
    title: {
      zh: '如何设计生产级高可靠 Function Calling / Tool Execution 引擎？幂等性、超时重试、沙箱与人工审批（HITL）如何落地？',
      en: 'How do you build a production-grade Tool Execution engine with idempotency, schema validation, sandboxing, and Human-in-the-Loop (HITL) approvals?'
    },
    tags: ['Tool Use', 'Idempotency', 'HITL', 'Sandboxing', 'Error Recovery'],
    testedPoints: {
      zh: [
        '工具分级治理：Read-Only（自动执行）vs Reversible Write（自动+审计）vs High-Impact Side Effect（强制 HITL 审批）',
        '为什么副作用工具（发邮件、退款、建单）必须带业务级 Idempotency Key 防止重试重复扣款',
        '面向 LLM 的错误设计：返回结构化、可自修复的错误提示，而不是抛 500 堆栈崩溃循环',
        '代码/命令执行工具的强隔离沙箱（MicroVM / gVisor / 容器无网只读挂载）'
      ],
      en: [
        'Tool risk tiers: Read-only (auto) vs Reversible write (logged) vs Destructive/External (mandatory HITL)',
        'Idempotency keys on side-effecting tools to prevent duplicate charges/emails on retries',
        'LLM-actionable structured errors so the model can self-correct instead of crashing the loop',
        'Strong sandboxing (MicroVM / gVisor / network-restricted containers) for code execution tools'
      ]
    },
    interviewerIntent: {
      zh: '考察把 Agent 接入真实业务 API 时的工程敬畏心——一次没做幂等性的退款工具重试就是 P0 生产事故。',
      en: 'Tests engineering rigor when connecting Agents to real APIs — one non-idempotent refund retry is a P0 incident.'
    },
    tldr: {
      zh: [
        '永远不要盲信模型传入的参数：Tool Executor 在执行前必须强制做 Schema + 业务权限校验（校验该用户是否有权操作该 `order_id`，绝不信模型编造的 `user_id`）。',
        '按风险分级授权：只读工具静默执行；发外部消息/改生产数据/资金操作必须走 Human-in-the-Loop（挂起状态机，展示精确 diff/参数摘要，等用户显式确认后再恢复执行）。',
        '副作用工具强制传入确定性 `idempotency_key`（如 `hash(run_id, step_id, tool_name, canonical_args)`），网络超时重试绝不产生重复扣款或重复发信。',
        '工具出错时不要把整条 Agent 链路炸掉：区分可自修复错误（参数不对 → 返回清晰修复建议给 LLM 重试）与不可恢复错误（下游熔断 → 终止并降级提示）。'
      ],
      en: [
        'Never trust model-supplied arguments blindly: validate schema AND server-side authorization (derive `user_id` from verified session auth, never from LLM arguments).',
        'Tier tools by blast radius: auto-run read-only calls; pause state machine for explicit Human-in-the-Loop approval on destructive, financial, or external-communication tools.',
        'Attach deterministic `idempotency_key`s to all write tools so timeout retries never double-charge or double-send.',
        'Return concise, actionable error messages for recoverable parameter errors so the LLM can self-correct, while circuit-breaking fatal infra errors.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. 工具执行安全铁律：身份来自会话，绝不来自模型参数', en: '1. Security Invariant: Identity From Session, Never LLM Args' },
        body: {
          zh: '新手最常犯的致命漏洞是在工具 Schema 里暴露 `user_id` 字段让模型传参。一旦发生 Prompt Injection，攻击者只需让模型传 `user_id="admin"` 就能越权读写他人数据！正确做法是把认证上下文 `ctx.authenticated_user_id` 从后端中间件注入 Tool Executor，Tool Schema 中只暴露业务资源参数，执行前在后端校验所有权。',
          en: 'A classic critical bug is exposing `user_id` as an LLM tool argument. Prompt injection can trivially swap it to another user. Always inject `ctx.authenticated_user_id` from verified server auth outside the LLM\'s control and verify resource ownership before execution.'
        }
      },
      {
        heading: { zh: '2. 工具返回值的上下文防爆护栏', en: '2. Protecting Context from Oversized Tool Payloads' },
        body: {
          zh: '数据库查询或网页抓取工具经常一不小心返回 500KB 文本，瞬间撑爆 Context Window。Tool Executor 应该统一做输出截断与分页：限制最大返回字符（如 8K chars），超限时自动落盘到 Artifact 并返回「前 N 条预览 + 总条数 + 过滤建议」。',
          en: 'Unbounded DB queries or web scrapes can dump 500KB into the prompt. Enforce output size caps (e.g., 8K chars) in the Tool Executor: spill oversized payloads to an artifact store and return a compact preview plus pagination/filter hints.'
        }
      }
    ],
    codeExample: {
      language: 'typescript',
      title: {
        zh: '带权限校验、幂等键、超时与输出裁剪的 Tool Dispatcher',
        en: 'Tool Dispatcher with Auth, Idempotency, Timeout & Output Truncation'
      },
      code: `import crypto from 'node:crypto';

interface ExecutionContext {
  runId: string;
  stepId: number;
  authenticatedUserId: string; // Always injected by server auth, never from LLM
}

interface ToolSpec {
  name: string;
  riskTier: 'read' | 'write' | 'destructive';
  timeoutMs: number;
  execute: (args: Record<string, unknown>, ctx: ExecutionContext, idempotencyKey: string) => Promise<unknown>;
}

export async function dispatchTool(
  tool: ToolSpec,
  args: Record<string, unknown>,
  ctx: ExecutionContext,
  approvedByHuman: boolean
) {
  if (tool.riskTier === 'destructive' && !approvedByHuman) {
    return { status: 'approval_required', tool: tool.name, args };
  }

  const idempotencyKey = crypto
    .createHash('sha256')
    .update(\`\${ctx.runId}:\${ctx.stepId}:\${tool.name}:\${JSON.stringify(args)}\`)
    .digest('hex');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), tool.timeoutMs);
  try {
    const raw = await Promise.race([
      tool.execute(args, ctx, idempotencyKey),
      new Promise((_, reject) =>
        controller.signal.addEventListener('abort', () => reject(new Error('Tool timeout')))
      ),
    ]);
    const serialized = JSON.stringify(raw);
    const maxChars = 8000;
    return {
      status: 'ok',
      output: serialized.length > maxChars
        ? \`\${serialized.slice(0, maxChars)}\\n...[truncated \${serialized.length - maxChars} chars; narrow your filter]\`
        : serialized,
    };
  } catch (err) {
    // Actionable error for LLM recovery without leaking internal stack traces
    return { status: 'tool_error', retryable: true, message: err instanceof Error ? err.message : 'Unknown error' };
  } finally {
    clearTimeout(timer);
  }
}`
    },
    followUps: [
      {
        q: { zh: '代码解释器/命令行工具应该用什么级别的沙箱？普通的 Docker 容器够安全吗？', en: 'Is a default Docker container safe enough for an Agent code-execution sandbox?' },
        a: {
          zh: '默认共享宿主内核的 Docker 不够安全（存在容器逃逸与 SSRF 打内网/元数据服务风险）。生产环境应使用强隔离运行时（Firecracker MicroVM、gVisor 或 Kata Containers），并配置无默认出网、禁止访问 `169.254.169.254` 云元数据、CPU/内存/磁盘配额和短生命周期自动销毁。',
          en: 'Standard Docker shares the host kernel and risks breakout or SSRF to cloud metadata (`169.254.169.254`). Production code sandboxes use MicroVMs (Firecracker) or gVisor/Kata with egress deny-by-default, tight cgroup quotas, and ephemeral teardown.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '把用户 ID 或租户 ID 写在工具入参里交给模型传，造成严重越权漏洞。',
        '忘记限制单个工具输出的字符数，一条 `SELECT *` 直接把 128K 上下文撑爆。'
      ],
      en: [
        'Letting the LLM pass `user_id` or `tenant_id` as tool arguments instead of injecting them from server auth.',
        'Allowing unbounded tool outputs to blow up the context window and crash the run.'
      ]
    }
  },
  {
    id: 'e5',
    layerId: 'execution',
    difficulty: 'L3',
    type: 'system-design',
    frequency: 'medium',
    readMinutes: 6,
    title: {
      zh: '如何架构长周期运行（Long-Running）的 Stateful Agent？断点续跑（Checkpointing）、挂起等待人工确认与优雅恢复如何实现？',
      en: 'How do you architect Long-Running Stateful Agents with Checkpointing, HITL pause/resume, and crash recovery?'
    },
    tags: ['Long-Running Agent', 'Checkpointing', 'Durable Execution', 'Resume', 'Compaction'],
    testedPoints: {
      zh: [
        '为什么长任务 Agent 不能绑死在单次 HTTP 请求内存中（部署重启、超时、人工审批等待）',
        'Checkpointing（每步状态持久化到 PostgreSQL）与 Durable Execution（Temporal / 状态机）思想',
        '挂起（Interrupt）与恢复（Resume）协议：如何安全跨越数小时等待人工点击批准',
        '结合上下文压缩与事件溯源（Event Sourcing）实现可回放排障（Time-Travel Debugging）'
      ],
      en: [
        'Why long-running agents cannot live solely in HTTP request memory (deploys, timeouts, human wait times)',
        'Step-level Checkpointing in PostgreSQL and Durable Execution principles',
        'Interrupt & Resume lifecycle across hours-long human approvals',
        'Event sourcing for replayable debugging ("time-travel") and safe compaction'
      ]
    },
    interviewerIntent: {
      zh: '面向 Senior / Staff AI 工程师的架构深水题：考察分布式系统可靠性思维与 Agent 执行引擎的结合。',
      en: 'A Senior/Staff AI Engineer system design question blending distributed reliability with Agent execution.'
    },
    tldr: {
      zh: [
        '长周期 Agent（跑几分钟到几小时、含人工审批）必须将「执行线程」与「状态存储」彻底解耦：每完成一个节点（LLM 决策或工具返回），原子写入一个不可变 Checkpoint 到 PostgreSQL。',
        '遇到 HITL 审批或异步 Webhook 时，将 Run 状态置为 `WAITING_FOR_APPROVAL` 并释放 Worker 进程，零资源空转；审批回调到达时，通过乐观锁（`version` / `status` CAS）重新入队从最新 Checkpoint 续跑。',
        '宕机重启时，Worker 根据 `run_id` 加载最新 Checkpoint，结合每个副作用工具的 `idempotency_key` 实现精确一次（Effectively-Once）恢复，不重跑已成功步骤。',
        '持久化完整 Event Log（用于审计与 Time-Travel 回放），同时在 Checkpoint 里维护一份压缩后的 Working Context 供模型推理，兼顾可审计性与低 Token 成本。'
      ],
      en: [
        'Decouple compute from state: after every LLM decision or tool completion, atomically persist an immutable Checkpoint to PostgreSQL.',
        'When waiting for human approval or an external webhook, transition status to `WAITING_FOR_APPROVAL` and release the worker (zero idle compute). Resume via optimistic locking (`CAS`) when the callback arrives.',
        'On crash/restart, reload the latest checkpoint and rely on tool `idempotency_key`s for effectively-once recovery without duplicating completed side effects.',
        'Keep an append-only Event Log for auditing/time-travel replay alongside a compacted working context for inference.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. 状态机生命周期与数据库表核心设计', en: '1. Durable Run Lifecycle & Core Schema' },
        body: {
          zh: '核心两张表就能撑起极高可靠性的有状态 Agent：',
          en: 'Two clean relational tables provide rock-solid durability:'
        },
        bullets: {
          zh: [
            '`agent_runs`：`run_id`, `tenant_id`, `status (RUNNING | WAITING_HUMAN | COMPLETED | FAILED)`, `current_step`, `version (乐观锁)`, `budget_used_tokens`, `lease_expires_at`（Worker 租约防僵死）。',
            '`agent_checkpoints`：`run_id`, `step_no (PK)`, `state_json`（压缩后工作上下文 + 变量）, `pending_tool_calls`, `created_at`（支持回滚到任意历史步重跑实验）。'
          ],
          en: [
            '`agent_runs`: `run_id`, `tenant_id`, `status (RUNNING | WAITING_HUMAN | COMPLETED | FAILED)`, `current_step`, `version` (optimistic lock), `budget_used_tokens`, `lease_expires_at` (heartbeat lease).',
            '`agent_checkpoints`: `run_id`, `step_no`, `state_json` (compacted working state), `pending_tool_calls`, `created_at` (enables time-travel replay from any prior step).'
          ]
        }
      },
      {
        heading: { zh: '2. 并发竞态防护：防止同一 Run 被两个 Worker 同时推进', en: '2. Preventing Split-Brain Execution Across Workers' },
        body: {
          zh: '如果用户连续双击「批准」按钮或消息队列重复投递，未加锁会导致同一 Run 被两个 Worker 并发推进。通过数据库原子 CAS 更新（`UPDATE agent_runs SET status="RUNNING", version=version+1 WHERE run_id=$1 AND status="WAITING_HUMAN" AND version=$2`）保证全局同一时刻仅有一个 Worker 持有执行权。',
          en: 'Duplicate queue deliveries or double-clicked approvals can cause split-brain execution. Guard state transitions with an atomic SQL compare-and-swap (`WHERE run_id=$1 AND status=\'WAITING_HUMAN\' AND version=$2`) so only one worker claims execution.'
        }
      }
    ],
    codeExample: {
      language: 'sql',
      title: {
        zh: '基于乐观锁与租约（Lease）的 Agent Run 原子抢占 SQL',
        en: 'Atomic Optimistic-Lock Claim & Heartbeat Recovery SQL'
      },
      code: `-- Atomically resume a paused run when human approval arrives (prevents double-click races)
UPDATE agent_runs
SET status = 'RUNNING',
    version = version + 1,
    worker_id = $2,
    lease_expires_at = NOW() + INTERVAL '90 seconds',
    updated_at = NOW()
WHERE run_id = $1
  AND status = 'WAITING_HUMAN'
  AND version = $3
RETURNING run_id, current_step, version;

-- Reaper query: safely reclaim runs orphaned by crashed workers after lease expiry
SELECT run_id, current_step, version
FROM agent_runs
WHERE status = 'RUNNING'
  AND lease_expires_at < NOW()
FOR UPDATE SKIP LOCKED
LIMIT 10;`
    },
    followUps: [
      {
        q: { zh: '如果某个旧 Run 挂起了 3 天，期间你升级了 Agent 代码或改了 Tool Schema，恢复时怎么兼容？', en: 'How do you resume a run paused for 3 days after deploying new Agent code or tool schemas?' },
        a: {
          zh: 'Checkpoint 中必须记录 `schema_version` 与 `workflow_version`。不兼容改动采用版本化路由（老 Run 走旧版本逻辑或写显式 state migration 函数），避免反序列化失败。',
          en: 'Persist `schema_version` and `workflow_version` in every checkpoint. Handle breaking changes via versioned handlers or explicit state migration functions on resume.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '把整个 Agent 循环放在单个 60 秒 HTTP 请求里同步跑完，稍微慢一点就触发网关 504 且所有中间状态全部丢失。',
        '缺乏 Worker Lease（心跳租约），容器 OOM 被杀后 Run 永远卡死在 `RUNNING` 状态。'
      ],
      en: [
        'Running multi-minute Agent loops synchronously inside a single HTTP handler that hits 504 timeouts and drops all state.',
        'Omitting worker heartbeat leases, leaving runs permanently stuck in `RUNNING` after a container OOM.'
      ]
    }
  }
];

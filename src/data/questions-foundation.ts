import type { InterviewQuestion } from '../types';

export const FOUNDATION_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'f1',
    layerId: 'foundation',
    difficulty: 'L2',
    type: 'concept',
    frequency: 'high',
    readMinutes: 7,
    title: {
      zh: 'KV Cache、PagedAttention 与 Prompt Caching 的底层原理是什么？如何量化延迟与成本优化？',
      en: 'How do KV Cache, PagedAttention, and Prompt Caching work, and how do you quantify their latency and cost impact?'
    },
    tags: ['KV Cache', 'Prefill vs Decode', 'PagedAttention', 'Prompt Caching', 'TTFT / TPOT'],
    testedPoints: {
      zh: [
        'Transformer 自回归推理的 Prefill（计算密集）与 Decode（访存密集）两阶段差异',
        'KV Cache 显存占用公式与 GQA（Grouped-Query Attention）的压缩收益',
        'vLLM PagedAttention 如何消除显存碎片并提升并发 Batch Size',
        'Prefix / Prompt Caching 命中条件及应用层最大化缓存命中的工程实践'
      ],
      en: [
        'Compute-bound Prefill vs memory-bandwidth-bound Decode phases in autoregressive inference',
        'KV Cache VRAM sizing formula and GQA (Grouped-Query Attention) compression savings',
        'How vLLM PagedAttention eliminates fragmentation to increase concurrent batch throughput',
        'Prefix / Prompt Caching hit conditions and application-layer prompt layout best practices'
      ]
    },
    interviewerIntent: {
      zh: '面试官想区分「只调过 API 的使用者」和「懂推理瓶颈、能帮公司省 60% 推理账单并压低 P95 TTFT 的工程师」。',
      en: 'Interviewers separate API-only users from engineers who understand inference bottlenecks and can cut inference bills by 60%+ while lowering P95 TTFT.'
    },
    tldr: {
      zh: [
        '推理分两阶段：Prefill 并行算完输入并生成初始 KV Cache（决定 TTFT，Compute-bound）；Decode 逐 token 读取 KV Cache（决定 TPOT，Memory-bandwidth-bound）。',
        'KV Cache 空间复杂度随 `2 × 层数 × KV头数 × 头维度 × 序列长度 × Batch × 精度字节` 线性增长，GQA 与 FP8 KV 量化是核心减负手段。',
        'PagedAttention 借鉴操作系统虚拟内存分页，将 KV 拆成固定大小的 Block 非连续存储，几乎消除显存碎片并支持前缀共享（Copy-on-Write）。',
        '工程侧通过「稳定前缀放最前、动态变量放末尾」最大化 Prompt Caching 命中率，常见 Agent/长文档场景可降低 50%–90% 输入成本并显著缩短 TTFT。'
      ],
      en: [
        'Inference has two phases: Prefill processes the input in parallel to populate the initial KV Cache (sets TTFT, compute-bound); Decode reads the full KV Cache every step (sets TPOT, memory-bandwidth-bound).',
        'KV Cache memory scales as `2 × layers × kv_heads × head_dim × seq_len × batch × bytes_per_elem`; GQA and FP8 KV quantization are primary levers.',
        'PagedAttention applies OS virtual-memory paging to store KV blocks non-contiguously, eliminating fragmentation and enabling copy-on-write prefix sharing.',
        'In application code, place static instructions, tools, and shared docs at the prefix and dynamic user turns at the tail to maximize Prompt Caching hits (50%–90% input cost reduction and faster TTFT).'
      ]
    },
    sections: [
      {
        heading: { zh: '1. Prefill vs Decode：为什么长上下文首字慢，并发高时吞吐上不去？', en: '1. Prefill vs Decode: Why Long Context Hurts TTFT & Concurrency' },
        body: {
          zh: '自回归生成每个新 token 时，如果每次都重算前面所有 token 的 Key/Value 投影，复杂度是 O(N²)。KV Cache 缓存历史每层的 K 和 V 张量，使 Decode 阶段单步降为 O(N)，但代价是巨大的显存容量和 HBM 带宽压力。',
          en: 'Recomputing K/V projections for all prior tokens at every step would cost O(N²). Caching historical K/V tensors reduces each Decode step to O(N), trading compute for VRAM capacity and HBM memory bandwidth.'
        },
        table: {
          headers: {
            zh: ['阶段', '瓶颈类型', '核心指标', '主要优化手段'],
            en: ['Phase', 'Bottleneck', 'Key Metric', 'Primary Optimizations']
          },
          rows: [
            {
              zh: ['Prefill（首字计算）', 'Compute-bound（算力密集）', 'TTFT（首 Token 延迟）', 'Prompt Caching、Chunked Prefill、FlashAttention'],
              en: ['Prefill', 'Compute-bound', 'TTFT (Time to First Token)', 'Prompt Caching, Chunked Prefill, FlashAttention']
            },
            {
              zh: ['Decode（逐字生成）', 'Memory-bandwidth-bound（访存密集）', 'TPOT / Tokens/s', 'Continuous Batching、GQA、FP8/INT4 量化、Speculative Decoding']
            ,
              en: ['Decode', 'Memory-bandwidth-bound', 'TPOT / Output Tokens/s', 'Continuous Batching, GQA, FP8/INT4 Quantization, Speculative Decoding']
            }
          ]
        }
      },
      {
        heading: { zh: '2. 显存估算公式与 PagedAttention 破局点', en: '2. Memory Math & Why PagedAttention Matters' },
        body: {
          zh: '面试时能快速估算一个 70B 模型（80 层、8 个 GQA KV 头、head_dim=128、BF16=2 bytes）在 32K 上下文下的单请求 KV Cache：2 × 80 × 8 × 128 × 32,768 × 2B ≈ 10.7 GB！传统连续分配必须按最大长度预留显存，60%+ 显存被内部碎片浪费。vLLM 的 PagedAttention 通过 Block Table 将逻辑连续的 token 映射到物理离散的 KV Block，显存利用率逼近 96%+。',
          en: 'Quick mental math for a 70B GQA model (80 layers, 8 KV heads, head_dim=128, BF16=2B) at 32K context: 2 × 80 × 8 × 128 × 32,768 × 2B ≈ 10.7 GB per request! Contiguous allocation wastes 60%+ VRAM on max-length reservation. PagedAttention maps logical tokens to fixed-size non-contiguous physical blocks via a Block Table, pushing utilization above 96%.'
        }
      },
      {
        heading: { zh: '3. 应用层如何最大化 Prompt Caching（Prefix Caching）命中率', en: '3. Application-Layer Playbook for Prompt Caching' },
        body: {
          zh: '无论是云端 API 的 Prompt Caching 还是自建 vLLM/SGLang 的 Automatic Prefix Caching（RadixAttention），底层都是「前缀精确匹配」。哪怕第 1 行插入一个变化的时间戳或随机 UUID，整段前缀缓存就会全部失效。',
          en: 'Both hosted Prompt Caching and self-hosted Prefix Caching (vLLM / SGLang RadixAttention) require exact prefix matches. Injecting a changing timestamp or UUID at line 1 invalidates the entire cached prefix.'
        },
        bullets: {
          zh: [
            '严格分层排序：[1. 固定 System Prompt] → [2. 排序稳定的 Tool Schemas] → [3. 静态参考文档/Few-shot] → [4. 历史对话] → [5. 动态时间戳/当前用户输入]。',
            'JSON Key 与 Tool 列表必须在序列化前按名称稳定排序，避免字典遍历顺序抖动破坏缓存。',
            '在多轮 Agent 循环中采用 Append-Only 历史记录，切忌中途改写早期 System Prompt 或修改历史消息体。'
          ],
          en: [
            'Order strictly from static to volatile: [1. Static System Prompt] → [2. Deterministically sorted Tool Schemas] → [3. Shared docs / few-shots] → [4. Conversation history] → [5. Dynamic timestamp & latest user turn].',
            'Sort JSON keys and tool definitions deterministically before serialization so dict ordering never busts the cache.',
            'Keep multi-turn Agent transcripts append-only; never mutate earlier turns or mid-session system instructions.'
          ]
        }
      }
    ],
    codeExample: {
      language: 'python',
      title: {
        zh: 'KV Cache 显存计算与 Prefix-Cache 友好消息构造器',
        en: 'KV Cache Memory Estimator & Prefix-Cache-Friendly Prompt Builder'
      },
      code: `from dataclasses import dataclass
import json

@dataclass(frozen=True)
class ModelConfig:
    num_layers: int
    num_kv_heads: int
    head_dim: int
    bytes_per_elem: int = 2  # BF16/FP16 = 2, FP8 = 1

def estimate_kv_cache_gb(cfg: ModelConfig, seq_len: int, batch_size: int = 1) -> float:
    total_bytes = (
        2 * cfg.num_layers * cfg.num_kv_heads * cfg.head_dim
        * seq_len * batch_size * cfg.bytes_per_elem
    )
    return total_bytes / (1024 ** 3)

def build_cache_friendly_messages(
    static_system: str,
    tools: list[dict],
    history: list[dict],
    user_query: str,
    request_time_iso: str,
) -> tuple[list[dict], list[dict]]:
    # 1. Sort tools deterministically to keep prefix hash identical across turns
    stable_tools = sorted(tools, key=lambda t: t["name"])
    # 2. Never put volatile timestamps inside static_system!
    messages = [
        {"role": "system", "content": static_system},
        *history,
        {
            "role": "user",
            "content": f"[RequestTime: {request_time_iso}]\\n{user_query}",
        },
    ]
    return messages, stable_tools

# Example: Llama-3-70B style GQA config at 32K context
cfg = ModelConfig(num_layers=80, num_kv_heads=8, head_dim=128, bytes_per_elem=2)
print(f"32K single-request KV Cache: {estimate_kv_cache_gb(cfg, 32768):.2f} GB")`
    },
    followUps: [
      {
        q: { zh: 'Chunked Prefill 解决什么问题？', en: 'What problem does Chunked Prefill solve?' },
        a: {
          zh: '当一个 64K 长输入的 Prefill 独占 GPU 数秒时，同机正在 Decode 的短请求会出现严重卡顿（Head-of-line blocking）。Chunked Prefill 把长 Prefill 切成固定 token 块与 Decode 请求混合调度，大幅稳定 P99 TPOT。',
          en: 'A single 64K Prefill can stall concurrent Decode requests for seconds (head-of-line blocking). Chunked Prefill splits long Prefills into fixed chunks interleaved with Decode steps, stabilizing P99 TPOT.'
        }
      },
      {
        q: { zh: 'Prefill/Decode 分离部署（PD Disaggregation）为什么流行？', en: 'Why is Prefill-Decode Disaggregation gaining adoption?' },
        a: {
          zh: 'Prefill 要高算力（TFLOPS）而 Decode 要高带宽（HBM/显存容量），放在同一张卡上资源错配且互相干扰。分离部署后各自独立弹性扩缩容，再通过 RDMA/NVLink 传 KV Cache。',
          en: 'Prefill needs raw TFLOPS while Decode needs HBM bandwidth and capacity. Separating them onto distinct pools with fast KV transfer eliminates interference and lets each scale independently.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '在 System Prompt 顶部写入 `Current time: 2026-12-30 14:22:01`，导致 Prompt Caching 命中率归零。',
        '混淆模型权重显存与 KV Cache 显存，忽略高并发长上下文下 KV Cache 往往比权重更早撑爆显存。'
      ],
      en: [
        'Injecting a live timestamp at the top of the System Prompt, dropping Prompt Caching hit rate to 0%.',
        'Confusing model weight memory with KV Cache memory — under high concurrency and long contexts, KV Cache often OOMs before weights.'
      ]
    }
  },
  {
    id: 'f2',
    layerId: 'foundation',
    difficulty: 'L2',
    type: 'system-design',
    frequency: 'high',
    readMinutes: 6,
    title: {
      zh: '什么是 Context Engineering（上下文工程）？长上下文场景如何解决上下文腐化（Context Rot）与预算治理？',
      en: 'What is Context Engineering, and how do you mitigate Context Rot and manage token budgets in long-running workflows?'
    },
    tags: ['Context Engineering', 'Context Rot', 'Compaction', 'Lost in the Middle', 'Token Budget'],
    testedPoints: {
      zh: [
        'Context Engineering 与传统 Prompt Engineering 的本质区别',
        'Context Rot（上下文腐化 / 注意力稀释）与 Lost-in-the-Middle 现象',
        '上下文治理四大策略：Write（外化）、Select（按需召回）、Compress（压缩摘要）、Isolate（子任务隔离）',
        '工程化 Token 预算分配器设计'
      ],
      en: [
        'Core difference between systematic Context Engineering and ad-hoc Prompt Engineering',
        'Context Rot (attention dilution) and Lost-in-the-Middle degradation even with 200K+ windows',
        'Four pillars of context control: Write, Select, Compress, and Isolate',
        'Engineering a deterministic token budget allocator'
      ]
    },
    interviewerIntent: {
      zh: '2025-2026 年模型窗口已达 200K–1M，面试官想确认你不会无脑把所有日志/工具输出塞进窗口，而是懂得把上下文当成稀缺「工作内存」来精密调度。',
      en: 'Even with 200K–1M windows, stuffing everything in degrades accuracy. Interviewers want to see you treat context as scarce working memory.'
    },
    tldr: {
      zh: [
        'Prompt Engineering 关注「单次怎么写好指令」，Context Engineering 关注「在每一步推理前，如何动态组装最小、最相关、高信噪比的完整信息集合（指令 + 工具 + 记忆 + 检索 + 历史）」。',
        '窗口大 ≠ 推理强：无关日志、冗长 JSON 工具返回和矛盾的旧结论会导致注意力稀释（Context Rot），准确率随噪声急剧下降。',
        '四大核心手段：Write（大产物落盘/状态表，上下文只留引用）、Select（按需检索与渐进式加载 Skills）、Compress（结构化 Compaction 保留决策与事实）、Isolate（用 Sub-agent 隔离脏探索过程，只回传精炼结论）。',
        '生产系统必须显式划分 Token 预算池（System / Tools / Memory / RAG / Recent Turns / Output Reserve），超限按优先级确定性裁剪。'
      ],
      en: [
        'Prompt Engineering crafts instructions; Context Engineering dynamically assembles the minimal, highest-signal set of instructions, tools, memory, retrieved evidence, and history before every model call.',
        'Larger windows do not eliminate attention dilution: noisy tool payloads, stale attempts, and conflicting turns cause Context Rot.',
        'Four proven levers: Write (externalize artifacts/state and pass handles), Select (retrieve/load Skills on demand), Compress (structured compaction preserving decisions & constraints), Isolate (delegate messy exploration to sub-agents).',
        'Production apps enforce explicit token budget partitions with deterministic pruning rather than blind truncation.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. Context Engineering 的四个工程原语', en: '1. Four Primitives of Context Engineering' },
        body: {
          zh: '将 LLM 视作 CPU，Context Window 就是 RAM。优秀的 Context 架构本质是内存管理：',
          en: 'Treat the LLM as a CPU and its context window as RAM. Effective context engineering is working-memory management:'
        },
        table: {
          headers: {
            zh: ['策略', '核心做法', '典型落地场景'],
            en: ['Strategy', 'Mechanism', 'Production Pattern']
          },
          rows: [
            {
              zh: ['Write（外化）', '将长输出/计划/中间数据写入外部状态或文件，上下文仅保留 ID 与摘要', 'Agent Scratchpad、Artifact 存储、结构化 Todo 状态机'],
              en: ['Write', 'Persist large outputs/plans externally; keep pointers & summaries in context', 'Agent scratchpads, artifact files, structured task state']
            },
            {
              zh: ['Select（筛选）', '仅注入当前步骤必需的工具定义、RAG 证据与相关记忆', 'Hybrid RAG Top-K、Skills 按需加载、动态 Few-shot'],
              en: ['Select', 'Inject only step-relevant tools, RAG chunks, and memories', 'Hybrid RAG Top-K, on-demand Skills, dynamic few-shots']
            },
            {
              zh: ['Compress（压缩）', '触发阈值时先截断陈旧 Tool Result，再做结构化摘要（保留目标/已修改文件/未决约束）', '长对话 Compaction、大 JSON 工具输出投影过滤'],
              en: ['Compress', 'Trim stale tool payloads first, then run structured compaction (goals, diffs, constraints)', 'Long-session compaction, tool-output field projection']
            },
            {
              zh: ['Isolate（隔离）', '将多步代码搜索或网页调研交给独立子 Agent，主上下文只接收最终摘要', 'Research Sub-agent、Parallel Codebase Audit'],
              en: ['Isolate', 'Run noisy multi-step search in a sub-agent; return only distilled findings', 'Research sub-agent, parallel codebase audit']
            }
          ]
        }
      },
      {
        heading: { zh: '2. 如何缓解 Lost-in-the-Middle 与指令漂移', en: '2. Mitigating Lost-in-the-Middle & Instruction Drift' },
        body: {
          zh: '研究表明模型对上下文开头和结尾的注意力显著高于中间段。因此在长文档问答和长链 Agent 中，需要控制关键信息的位置布局，并用结构化 XML/Markdown 标签清晰隔离「不可信数据」与「系统指令」。',
          en: 'Models attend far more strongly to the beginning and end of the context than the middle. Place critical constraints near boundaries and wrap untrusted data in explicit structural delimiters.'
        },
        bullets: {
          zh: [
            '把最关键的约束与输出格式放在 System Prompt 尾部或最新 User Turn 附近。',
            '检索片段按相关性重排后，采用「首尾强相关」排布，并严格限制总块数（通常 5–8 个高质量片段优于 30 个低质量片段）。',
            '工具返回原始 API JSON 前先做字段裁剪（Projection），丢弃无用 metadata、HTML 标签和超长 Base64。'
          ],
          en: [
            'Reinforce critical constraints and output schemas at boundaries near the active turn.',
            'Limit retrieved chunks to 5–8 high-precision reranked passages rather than 30 noisy chunks.',
            'Project/filter verbose tool responses before appending them to message history (strip metadata, HTML boilerplate, huge arrays).'
          ]
        }
      }
    ],
    codeExample: {
      language: 'typescript',
      title: {
        zh: '确定性 Context Budget 分配与历史压缩调度器',
        en: 'Deterministic Context Budget Allocator & Compaction Guard'
      },
      code: `interface BudgetConfig {
  maxContextTokens: number;
  outputReserve: number;
  systemTokens: number;
  toolsTokens: number;
  ragBudgetRatio: number; // e.g. 0.35 of remaining budget
}

interface ContextTurn {
  role: 'user' | 'assistant' | 'tool';
  content: string;
  tokens: number;
  pinned?: boolean;
}

export function allocateContextBudget(
  cfg: BudgetConfig,
  ragChunks: Array<{ text: string; tokens: number; score: number }>,
  history: ContextTurn[]
) {
  const usable = cfg.maxContextTokens - cfg.outputReserve - cfg.systemTokens - cfg.toolsTokens;
  if (usable <= 0) throw new Error('Static prompt + tools exceed context window');

  const ragLimit = Math.floor(usable * cfg.ragBudgetRatio);
  const selectedRag: string[] = [];
  let ragUsed = 0;

  for (const chunk of ragChunks) {
    if (ragUsed + chunk.tokens <= ragLimit) {
      selectedRag.push(chunk.text);
      ragUsed += chunk.tokens;
    }
  }

  // Give unused RAG budget back to recent conversation history
  let historyBudget = usable - ragUsed;
  const keptHistory: ContextTurn[] = [];
  let needsCompaction = false;

  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    if (turn.pinned || turn.tokens <= historyBudget) {
      keptHistory.unshift(turn);
      historyBudget -= turn.tokens;
    } else {
      needsCompaction = true;
      break;
    }
  }

  return { selectedRag, keptHistory, needsCompaction };
}`
    },
    followUps: [
      {
        q: { zh: '做历史压缩（Compaction）时最容易丢掉什么致命信息？', en: 'What critical details get lost during naïve history compaction?' },
        a: {
          zh: '最容易丢失「精确标识符」（文件路径、ID、报错行号）、「已经被证伪的失败尝试」（导致 Agent 重复踩坑）以及「用户隐式约束」。因此必须用固定 Schema 模板摘要，显式分栏记录：目标、已确认事实、关键文件路径/ID、失败教训、下一步计划。',
          en: 'Exact identifiers (file paths, IDs, line numbers), already-failed hypotheses (causing retry loops), and user constraints. Use a structured compaction schema with explicit sections for goals, verified facts, exact identifiers, dead ends, and next steps.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '迷信 1M 上下文窗口，不做检索过滤或工具输出裁剪，导致延迟飙升且模型注意力崩溃。',
        '每次请求都动态改写历史摘要并替换在前缀位置，破坏 Prompt Caching 导致成本翻倍。'
      ],
      en: [
        'Treating a 1M context window as a dumping ground without pruning noisy tool payloads.',
        'Re-summarizing early history on every single turn, busting Prompt Caching every request.'
      ]
    }
  },
  {
    id: 'f3',
    layerId: 'foundation',
    difficulty: 'L2',
    type: 'coding',
    frequency: 'high',
    readMinutes: 6,
    title: {
      zh: '生产环境如何保证 99.9%+ 可靠的 Structured Outputs（结构化输出）？Constrained Decoding 与 Tool Calling 有何差异？',
      en: 'How do you guarantee 99.9%+ reliable Structured Outputs in production? Compare Constrained Decoding vs JSON Mode vs Tool Calling.'
    },
    tags: ['Structured Outputs', 'Constrained Decoding', 'FSM / CFG', 'Pydantic / Zod', 'Tool Calling'],
    testedPoints: {
      zh: [
        'Prompt 约束 vs JSON Mode vs Structured Outputs（Constrained Decoding）vs Function Calling',
        '底层 FSM / CFG Logit Masking 原理及其对推理语义质量的潜在副作用',
        '应用层 Pydantic / Zod 业务校验 + 带错误反馈的定向重试（Repair Loop）',
        'Chain-of-Thought（reasoning 字段）前置设计避免结构化输出智商下降'
      ],
      en: [
        'Prompting vs JSON Mode vs Constrained Decoding vs Tool Calling trade-offs',
        'FSM/CFG logit masking mechanics and potential reasoning degradation if misused',
        'Pydantic/Zod semantic validation + targeted repair retry loop',
        'Placing a `reasoning` field before final verdict fields to preserve CoT quality'
      ]
    },
    interviewerIntent: {
      zh: '线上 AI 工作流 70% 的崩溃来自「下游解析 JSON 失败或字段语义非法」。面试官想看你是否懂语法保证与语义保证的分层设计。',
      en: 'Most production AI workflow crashes come from malformed JSON or semantically invalid fields. Interviewers test whether you separate syntactic guarantees from semantic validation.'
    },
    tldr: {
      zh: [
        'JSON Mode 只保证输出是合法 JSON，不保证符合你的字段名与类型；Structured Outputs 通过在采样阶段将不符合 JSON Schema（编译为 FSM/CFG）的 token logits 置为 -∞，实现 100% 语法级 Schema 合规。',
        '语法合规 ≠ 语义正确：Constrained Decoding 无法保证日期逻辑、业务枚举约束或引用 ID 真实存在，仍需 Pydantic/Zod 做业务校验与带精准报错信息的局部重试。',
        '关键技巧：在 Schema 中把 `reasoning` / `evidence` 字段放在最终 `decision` / `label` 字段之前，让自回归模型先思考再做结论，避免分类/评审准确率暴跌。',
        '若模型不支持原生 Schema 约束，可用单工具 Tool Calling + 严格 Schema 作为等价替代。'
      ],
      en: [
        'JSON Mode guarantees valid JSON syntax only, not your schema. Structured Outputs compile JSON Schema into an FSM/CFG and mask disallowed token logits to -∞ at decode time for 100% schema adherence.',
        'Syntactic validity ≠ semantic correctness: you still need Pydantic/Zod business rules and targeted repair retries for cross-field logic or real ID checks.',
        'Order schema fields deliberately: put `evidence` / `reasoning` BEFORE `decision` / `score` so autoregressive generation thinks before committing.',
        'When native structured outputs are unavailable, strict single-tool Function Calling provides a reliable fallback.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. 四种结构化输出方案横向对比', en: '1. Comparing Four Structured Output Approaches' },
        body: {
          zh: '根据模型能力与延迟要求选择正确的约束层级：',
          en: 'Choose the right enforcement tier based on model support and strictness requirements:'
        },
        table: {
          headers: {
            zh: ['方案', '保证级别', '优点', '局限性'],
            en: ['Approach', 'Guarantee', 'Pros', 'Limitations']
          },
          rows: [
            {
              zh: ['纯 Prompt 约束', '无保障（~92-97%）', '通用、零配置', '易出现 Markdown 包裹、尾逗号、缺字段'],
              en: ['Prompt-only', 'None (~92-97%)', 'Universal, zero setup', 'Markdown fences, trailing commas, missing keys']
            },
            {
              zh: ['JSON Mode', '合法 JSON 语法', '防止截断外层非 JSON 文本', '不校验 Key 名称、类型与枚举值'],
              en: ['JSON Mode', 'Valid JSON syntax', 'Prevents prose wrappers', 'No key, type, or enum guarantees']
            },
            {
              zh: ['Constrained Decoding (Strict Schema)', '100% 符合 JSON Schema 语法', '生产最稳、无需正则清洗', '不支持超复杂递归 Schema；首编译有冷启动开销'],
              en: ['Constrained Decoding', '100% JSON Schema syntax', 'Highest reliability, no regex hacks', 'Schema subset limits; minor first-compile overhead']
            },
            {
              zh: ['Strict Tool Calling', '强 Schema 约束 + 支持多分支', '天然支持流式参数与联合类型路由', '多一层 Tool wrapper，部分轻量模型指令跟随稍弱'],
              en: ['Strict Tool Calling', 'Strong schema + union routing', 'Supports multi-schema dispatch cleanly', 'Extra tool envelope; weaker on tiny models']
            }
          ]
        }
      },
      {
        heading: { zh: '2. 为什么字段顺序直接影响模型准确率？', en: '2. Why Field Ordering Directly Impacts Accuracy' },
        body: {
          zh: 'LLM 是从左到右逐 token 自回归生成的。如果你的 Schema 是 `{"approved": boolean, "reason": string}`，模型在还没分析理由之前就被迫先吐出 `true` 或 `false`，后面的 `reason` 只会变成事后合理化（Rationalization）！把 `analysis` 放在 `approved` 前面，往往能让分类/审校 F1 提升 8%–15%。',
          en: 'LLMs decode strictly left-to-right. With `{"approved": boolean, "reason": string}`, the model commits to `true`/`false` before reasoning, turning `reason` into post-hoc rationalization. Putting `analysis` before `approved` frequently boosts classification F1 by 8%–15%.'
        }
      }
    ],
    codeExample: {
      language: 'python',
      title: {
        zh: 'Pydantic v2 语义校验 + 错误回传定向重试封装',
        en: 'Pydantic v2 Semantic Validator + Targeted Repair Retry Loop'
      },
      code: `from typing import Literal
from pydantic import BaseModel, Field, model_validator, ValidationError

class SupportTriageResult(BaseModel):
    # Reasoning FIRST so autoregressive decoding evaluates evidence before deciding
    evidence_quotes: list[str] = Field(min_length=1, max_length=5)
    reasoning: str = Field(min_length=20, max_length=500)
    priority: Literal["P0", "P1", "P2", "P3"]
    requires_human_escalation: bool
    suggested_owner_team: Literal["billing", "infra", "security", "support"]

    @model_validator(mode="after")
    def validate_business_invariants(self) -> "SupportTriageResult":
        if self.priority == "P0" and not self.requires_human_escalation:
            raise ValueError("P0 incidents MUST set requires_human_escalation=True")
        return self

async def extract_with_repair(llm_call, messages: list[dict], max_retries: int = 2) -> SupportTriageResult:
    working = list(messages)
    for attempt in range(max_retries + 1):
        raw_json = await llm_call(working, response_schema=SupportTriageResult.model_json_schema())
        try:
            return SupportTriageResult.model_validate_json(raw_json)
        except ValidationError as exc:
            if attempt == max_retries:
                raise
            working.append({"role": "assistant", "content": raw_json})
            working.append({
                "role": "user",
                "content": f"Schema/business validation failed: {exc.errors()}. Fix only the invalid fields."
            })
    raise RuntimeError("Unreachable")`
    },
    followUps: [
      {
        q: { zh: '如果流式生成时突然因 `max_tokens` 截断导致 JSON 不完整怎么办？', en: 'How do you handle `max_tokens` truncation breaking JSON mid-stream?' },
        a: {
          zh: '1) 永远检查 `finish_reason == "length"`，绝不把截断输出静默当成完整解析；2) Schema 中用 `maxLength` / `maxItems` 限制自由文本长度；3) 触发截断时自动提高输出预算或改为分步抽取。',
          en: 'Always inspect `finish_reason == "length"` before parsing, bound prose fields in schema/instructions, and automatically fall back to a larger token budget or chunked extraction on truncation.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '以为开了 Structured Outputs 就不需要后端校验，忽略了跨字段业务规则与数据库外键真实性检查。',
        '把 `verdict` / `score` 放在 Schema 第一个字段，牺牲了模型推理质量。'
      ],
      en: [
        'Assuming Structured Outputs removes the need for semantic and foreign-key validation on the backend.',
        'Putting verdict/score before reasoning in the schema, hurting model judgment.'
      ]
    }
  },
  {
    id: 'f4',
    layerId: 'foundation',
    difficulty: 'L3',
    type: 'system-design',
    frequency: 'high',
    readMinutes: 7,
    title: {
      zh: 'Prompt / Context 工程、RAG、SFT（LoRA/QLoRA）、DPO 与 GRPO 应该如何决策选型？',
      en: 'How do you decide between Context Engineering, RAG, SFT (LoRA/QLoRA), DPO, and GRPO?'
    },
    tags: ['Fine-tuning', 'LoRA / QLoRA', 'DPO', 'GRPO', 'Catastrophic Forgetting'],
    testedPoints: {
      zh: [
        '知识注入（RAG）vs 行为/风格/格式内化（SFT）vs 偏好对齐（DPO）vs 可验证推理强化（GRPO/RLVR）',
        'LoRA / QLoRA 的低秩矩阵原理（ΔW = B·A）、Rank r 与 Alpha 超参直觉',
        '灾难性遗忘（Catastrophic Forgetting）成因与数据配比缓解方案',
        '投入产出比（ROI）视角：何时用大模型蒸馏小模型'
      ],
      en: [
        'Knowledge injection (RAG) vs behavior/format internalization (SFT) vs preference alignment (DPO) vs verifiable RL (GRPO)',
        'LoRA/QLoRA low-rank adaptation (ΔW = B·A), rank r, alpha, and target modules',
        'Catastrophic forgetting causes and replay-mix mitigation',
        'ROI perspective: distilling a frontier model into a specialized small model'
      ]
    },
    interviewerIntent: {
      zh: '非常经典的架构决策题：筛掉一上来就说「我们微调一个 7B 模型解决企业知识库问答」的候选人。',
      en: 'A classic architecture filter to spot candidates who jump straight to fine-tuning for dynamic enterprise knowledge.'
    },
    tldr: {
      zh: [
        '黄金原则：改「知识」（实时变化、需溯源、有权限隔离）用 RAG；改「行为/格式/领域表达/低延迟降本」（蒸馏小模型）才用微调。',
        '演进梯队：Context Engineering → RAG → Prompt/Eval 优化 → SFT（LoRA/QLoRA 教会稳定格式与领域范式）→ DPO（成对偏好纠偏）→ GRPO/RLVR（有明确可验证奖励的代码/数学/工具调用任务）。',
        'LoRA 冻结原权重 W，仅训练低秩旁路 B·A（参数量 <1%）；QLoRA 在 4-bit NF4 量化基座上叠加 LoRA，单卡即可微调，但推理前需注意反量化或合并开销。',
        '防灾难性遗忘：保留 10%–20% 通用指令回放数据（Replay Mix）、控制学习率与 Epoch（通常 1–3 epoch），并在通用基准 + 业务 Golden Set 上同步回归。'
      ],
      en: [
        'Rule of thumb: use RAG for changing, attributable, permissioned knowledge; use fine-tuning for behavior, tone, strict formatting, or distilling a frontier model into a fast/cheap small model.',
        'Escalation ladder: Context Engineering → RAG → Evals → SFT (LoRA/QLoRA) → DPO (paired preferences) → GRPO/RLVR (verifiable rewards like code tests, SQL execution, tool accuracy).',
        'LoRA freezes base weights W and trains low-rank adapters B·A (<1% params); QLoRA adds 4-bit NF4 base quantization to train on a single GPU.',
        'Prevent catastrophic forgetting by mixing 10%–20% general instruction replay data, keeping epochs low (1–3), and running both general and domain regression evals.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. 技术路线选型决策矩阵', en: '1. Technique Selection Matrix' },
        body: {
          zh: '面试时直接画出下表四个维度，逻辑会非常清晰：',
          en: 'Framing the choice across these four axes gives an immediately clear architectural answer:'
        },
        table: {
          headers: {
            zh: ['方法', '核心解决的问题', '数据门槛', '典型生产用例'],
            en: ['Method', 'Best Solved Problem', 'Data Requirement', 'Production Use Case']
          },
          rows: [
            {
              zh: ['Context + RAG', '动态事实知识、可溯源、租户隔离', '无需训练数据，只需文档管线', '企业知识库、客服工单、代码库问答'],
              en: ['Context + RAG', 'Fresh facts, citations, tenant ACLs', 'No training set; indexing pipeline', 'Enterprise KB, support copilot, codebase Q&A']
            },
            {
              zh: ['SFT (LoRA / QLoRA)', '固定输出格式、特定领域风格、高并发降本蒸馏', '500–10,000 条高质量「输入-理想输出」', '把 GPT-5/Claude 标注结果蒸馏到 8B 模型做高 QPS 分类/抽取'],
              en: ['SFT (LoRA / QLoRA)', 'Consistent format/tone, frontier-to-small distillation', '500–10k curated input/output pairs', 'Distill frontier traces into an 8B model for high-QPS extraction']
            },
            {
              zh: ['DPO', '抑制特定坏习惯（啰嗦、越界拒答、语气偏差）', '成对偏好数据 (prompt, chosen, rejected)', '客服话术风格对齐、减少不必要的过度拒答'],
              en: ['DPO', 'Suppressing unwanted habits (verbosity, bad tone, over-refusal)', 'Paired (prompt, chosen, rejected)', 'Tone alignment, reducing false refusals']
            },
            {
              zh: ['GRPO / RLVR', '多步推理、代码生成、SQL/工具调用准确率突破', '可自动执行的验证器（单测/编译器/规则）', 'Text-to-SQL、代码修复 Agent、结构化工具编排'],
              en: ['GRPO / RLVR', 'Multi-step reasoning, code/SQL/tool accuracy gains', 'Automated verifier (unit tests, executor)', 'Text-to-SQL, coding agents, complex tool planning']
            }
          ]
        }
      },
      {
        heading: { zh: '2. DPO 与 GRPO 的核心区别（高频追问）', en: '2. DPO vs GRPO (High-Frequency Follow-Up)' },
        body: {
          zh: '传统 PPO 需要维护 Policy、Reference、Reward、Value 四个模型，显存爆炸且训练不稳定。DPO 通过解析推导消除了显式 Reward Model 和在线采样，直接在离线偏好对上优化；但 DPO 容易受限于离线数据分布偏移。GRPO（Group Relative Policy Optimization）去掉了 Value/Critic 模型，对同一 prompt 在线采样一组 G 个输出，用可验证规则或奖励打分后在组内做均值方差归一化计算相对优势（Advantage），大幅降显存且极其适合代码、数学、工具调用等有确定性验证器的场景。',
          en: 'PPO requires four models (Policy, Ref, Reward, Value) and is notoriously unstable. DPO removes the explicit reward model via closed-form offline preference optimization, though it suffers from off-policy distribution shift. GRPO drops the Critic/Value network altogether: it samples a group of G completions per prompt, scores them (often with deterministic verifiers), and normalizes rewards within the group to compute relative advantage — ideal for code, math, and verifiable tool use.'
        }
      }
    ],
    codeExample: {
      language: 'python',
      title: {
        zh: 'GRPO 组内相对优势（Group Relative Advantage）核心计算逻辑',
        en: 'Core Group Relative Advantage Calculation in GRPO'
      },
      code: `import math

def compute_grpo_advantages(group_rewards: list[float], eps: float = 1e-6) -> list[float]:
    """
    Given rewards for G completions sampled from the same prompt,
    compute normalized relative advantages without a learned Critic/Value network.
    """
    if not group_rewards:
        return []
    mean_r = sum(group_rewards) / len(group_rewards)
    var_r = sum((r - mean_r) ** 2 for r in group_rewards) / len(group_rewards)
    std_r = math.sqrt(var_r)
    return [(r - mean_r) / (std_r + eps) for r in group_rewards]

# Example: 4 sampled SQL completions verified against a test DB
# Rewards combine syntactic validity (0.2) + exact query result match (0.8)
rewards = [0.0, 0.2, 1.0, 1.0]
print([round(a, 3) for a in compute_grpo_advantages(rewards)])
# Output: [-1.213, -0.772, 0.992, 0.992]`
    },
    followUps: [
      {
        q: { zh: '微调时为什么数据质量远比数据量重要？如何清洗？', en: 'Why does data quality beat quantity in SFT, and how do you curate it?' },
        a: {
          zh: '1000 条高一致、无矛盾、覆盖边界条件的精选数据通常碾压 5 万条脏数据。清洗流程：语义去重（MinHash/Embedding）→ 过滤截断与格式错误 → 强模型交叉打分过滤低质样本 → 按任务类型分层抽样并严格隔离测试集防泄露。',
          en: '1,000 consistent, edge-case-rich examples regularly beat 50k noisy rows. Pipeline: semantic deduplication → schema/truncation filters → frontier-model rubric filtering → stratified sampling with strict train/eval decontamination.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '试图用 SFT 让模型「背下」每天都在更新的公司文档——更新成本极高且无法做到权限隔离和准确引用。',
        '没有先跑通评测基线就盲目微调，最后根本无法证明微调是否真的优于改进后的 Prompt + RAG。'
      ],
      en: [
        'Trying to fine-tune rapidly changing company docs into model weights instead of using RAG.',
        'Fine-tuning before establishing a quantitative baseline eval — making it impossible to prove ROI.'
      ]
    }
  },
  {
    id: 'f5',
    layerId: 'foundation',
    difficulty: 'L1',
    type: 'written',
    frequency: 'high',
    readMinutes: 5,
    title: {
      zh: '采样解码参数（Temperature / Top-p / Top-k）、量化（FP8/INT4）与 Speculative Decoding 如何影响质量与吞吐？',
      en: 'How do decoding parameters (Temperature, Top-p), quantization (FP8/INT4), and Speculative Decoding affect output quality and throughput?'
    },
    tags: ['Temperature', 'Top-p', 'Quantization', 'Speculative Decoding', 'Inference'],
    testedPoints: {
      zh: [
        'Temperature 缩放 logits 的数学公式与 Top-p（Nucleus Sampling）动态截断机制',
        '为什么 `temperature=0` 仍可能出现轻微非确定性（浮点归约、MoE Batch 路由）',
        '量化（FP8 / AWQ / GPTQ）在显存带宽瓶颈下如何加速 Decode',
        'Speculative Decoding（投机解码）为何能做到「无损加速」'
      ],
      en: [
        'Logit scaling via Temperature and dynamic probability mass truncation via Top-p',
        'Why `temperature=0` can still show subtle non-determinism (floating-point reduction, MoE batch routing)',
        'How weight/KV quantization (FP8 / AWQ / GPTQ) accelerates memory-bound Decode',
        'Why Speculative Decoding achieves mathematically lossless speedup'
      ]
    },
    interviewerIntent: {
      zh: '笔试和一面高频基础题，考察对模型生成随机性控制和推理加速核心直觉是否扎实。',
      en: 'A staple written-exam and first-round question testing mathematical intuition on sampling and inference acceleration.'
    },
    tldr: {
      zh: [
        'Temperature T 除在 logits 上：`softmax(z_i / T)`。T 越小分布越尖锐（适合代码/抽取/Tool Call，常用 0–0.2）；T 越大越平坦（适合创意头脑风暴）。工程上建议只调 Temperature 或 Top-p 其中之一。',
        '即便设 `temperature=0`，因 GPU 并行矩阵乘浮点非结合律、动态 Batching 下的 MoE 路由差异，输出仍非 100% 比特级确定。',
        'Decode 是访存密集型：把权重从 BF16 量化到 FP8/INT4（如 AWQ 保护 1% 显著通道），单步搬运字节数减半或降至 1/4，直接成倍提升单请求生成速度。',
        'Speculative Decoding 用轻量 Draft 模型一次猜 k 个 token，再由大模型单次前向并行校验并按拒绝采样接受，输出分布与原大模型数学等价，在代码/JSON 等高可预测任务中可提速 1.8x–3x。'
      ],
      en: [
        'Temperature scales logits before softmax: `softmax(z_i / T)`. Lower T sharpens probabilities (0–0.2 for code/extraction/tools); higher T flattens them. Prefer tuning either Temperature or Top-p, not both aggressively.',
        'Even at `temperature=0`, floating-point non-associativity and dynamic-batch MoE routing can introduce slight non-determinism.',
        'Because Decode is memory-bandwidth bound, FP8/INT4 quantization (e.g., AWQ preserving salient channels) cuts weight bytes moved per token by 2x–4x, directly boosting speed.',
        'Speculative Decoding uses a small draft model to propose k tokens verified in one parallel pass by the target model with rejection sampling — mathematically lossless and 1.8x–3x faster on predictable text like code or JSON.'
      ]
    },
    sections: [
      {
        heading: { zh: '1. 不同业务场景的解码参数建议', en: '1. Decoding Presets by Workload' },
        body: {
          zh: '不要所有接口共用默认 `temperature=1.0`，按任务确定性要求分层配置：',
          en: 'Avoid using default `temperature=1.0` everywhere — match decoding parameters to determinism needs:'
        },
        table: {
          headers: {
            zh: ['场景', '推荐 Temperature', '关键补充配置'],
            en: ['Workload', 'Recommended Temp', 'Key Extras']
          },
          rows: [
            {
              zh: ['分类 / 抽取 / Tool Calling / SQL', '0.0 – 0.1', '配合 Strict Schema + 合理 max_tokens'],
              en: ['Extraction / Tools / SQL', '0.0 – 0.1', 'Pair with Strict Schema + tight max_tokens']
            },
            {
              zh: ['技术问答 / RAG 摘要 / 代码生成', '0.1 – 0.3', '保留轻微灵活性避免重复循环'],
              en: ['Tech Q&A / RAG / Code', '0.1 – 0.3', 'Mild flexibility without drifting off-fact']
            },
            {
              zh: ['营销文案 / 头脑风暴 / 多样化合成数据', '0.7 – 0.9', '可配合 Top-p 0.9 与 frequency_penalty'],
              en: ['Copywriting / Synthetic Data', '0.7 – 0.9', 'Combine with Top-p 0.9 & frequency_penalty']
            }
          ]
        }
      },
      {
        heading: { zh: '2. Speculative Decoding 为什么不会降低输出质量？', en: '2. Why Speculative Decoding Is Quality-Lossless' },
        body: {
          zh: '核心在于「Draft 负责猜，Target 负责并行审」。Target 模型一次前向即可算出 k+1 个位置的精确概率分布 p(x)，对比 Draft 概率 q(x)：若 p(x) ≥ q(x) 直接接受；否则以 p(x)/q(x) 概率接受，拒绝时从修正分布 norm(max(0, p - q)) 重采样一个 token。这保证了最终采样分布与单独跑 Target 模型完全一致！',
          en: 'The target model scores all k proposed tokens in a single parallel forward pass, obtaining exact p(x) vs draft q(x). If p(x) ≥ q(x), accept; otherwise accept with probability p(x)/q(x), and on rejection resample from norm(max(0, p - q)). This preserves the exact target output distribution!'
        }
      }
    ],
    codeExample: {
      language: 'python',
      title: {
        zh: '手写 Temperature + Top-p（Nucleus Sampling）采样器',
        en: 'Implementing Temperature + Top-p (Nucleus Sampling) from Scratch'
      },
      code: `import math
import random

def sample_top_p(logits: list[float], temperature: float = 0.7, top_p: float = 0.9) -> int:
    if temperature <= 0:
        return max(range(len(logits)), key=lambda i: logits[i])

    # 1. Numerically stable temperature-scaled softmax
    scaled = [z / temperature for z in logits]
    max_z = max(scaled)
    exps = [math.exp(z - max_z) for z in scaled]
    total = sum(exps)
    probs = [(i, e / total) for i, e in enumerate(exps)]

    # 2. Sort descending and keep smallest prefix whose cumulative prob >= top_p
    probs.sort(key=lambda x: x[1], reverse=True)
    kept = []
    cum = 0.0
    for idx, p in probs:
        kept.append((idx, p))
        cum += p
        if cum >= top_p:
            break

    # 3. Renormalize and sample
    r = random.random() * cum
    acc = 0.0
    for idx, p in kept:
        acc += p
        if r <= acc:
            return idx
    return kept[-1][0]`
    },
    followUps: [
      {
        q: { zh: '量化后模型在哪些任务上最先掉点？', en: 'Which tasks degrade first under aggressive INT4 quantization?' },
        a: {
          zh: '长上下文大海捞针（Needle-in-a-Haystack）、严格 JSON/代码语法、多步数学推理和罕见专有名词最敏感。上线前必须在业务 Golden Set 上对比 BF16 vs FP8/INT4 回归指标。',
          en: 'Long-context retrieval, strict JSON/code syntax, multi-step math, and rare entities degrade first. Always benchmark FP8/INT4 against BF16 on your domain golden set.'
        }
      }
    ],
    pitfalls: {
      zh: [
        '在面试中误以为 Speculative Decoding 会降低回答质量（其实它是数学无损的，但高 Batch 算力受限时加速比会收窄）。',
        '以为设了 `temperature=0` 就能把 LLM 当作 100% 确定性纯函数做缓存键或签名校验。'
      ],
      en: [
        'Claiming Speculative Decoding hurts accuracy (it is mathematically lossless, though gains shrink when GPU compute is already saturated at huge batch sizes).',
        'Assuming `temperature=0` guarantees bit-exact determinism across API calls.'
      ]
    }
  }
];

import type { InterviewExperience } from '../types';

export const INTERVIEW_EXPERIENCES: InterviewExperience[] = [
  {
    id: 'exp-1',
    companyType: { zh: '一线 AI 独角兽 · Coding / Agent 应用团队', en: 'Tier-1 AI Unicorn · Coding & Agent Team' },
    role: { zh: 'Senior AI Engineer（Agent & Context 方向）', en: 'Senior AI Engineer (Agent & Context)' },
    level: 'Senior / L5',
    date: '2026-10',
    outcome: 'offer',
    focusLayers: ['foundation', 'execution', 'governance'],
    summary: {
      zh: '全程极少考传统算法偏题，核心围绕「长周期 Coding Agent 的上下文治理、Prompt Cache 命中率优化、Skills/MCP 工具裁剪与离线 Eval 回归体系」展开深度实战追问。',
      en: 'Zero esoteric LeetCode puzzles; intensely practical rounds focused on long-horizon coding agent context management, prefix caching, MCP/Skills tool design, and CI eval gates.'
    },
    rounds: [
      {
        name: { zh: '一面：系统编码（45 min）', en: 'Round 1: Practical Coding (45 min)' },
        duration: '45 min',
        format: { zh: 'Python / TypeScript 现场手写可运行代码', en: 'Live runnable Python/TS coding' },
        questions: {
          zh: [
            '手写一个带最大步数限制、重复工具调用死循环检测、以及 Token 预算上限的异步 Agent Loop。',
            '追问：如果其中一个工具超时 10 秒，如何取消并向模型返回可自修复的错误信息？'
          ],
          en: [
            'Implement an async bounded Agent loop with max_steps, duplicate tool-call loop detection, and a token budget cap.',
            'Follow-up: If one tool times out after 10s, how do you cancel cleanly and return an LLM-actionable error?'
          ]
        },
        insight: {
          zh: '面试官非常看重代码边界感：主动区分可重试错误与致命错误、给 Tool Args 序列化排序防哈希抖动，拿到了 Strong Hire。',
          en: 'Interviewers rewarded boundary discipline: separating retryable vs fatal errors and canonicalizing tool arg JSON for loop hashes.'
        }
      },
      {
        name: { zh: '二面：Agent 与 Context 架构深挖（60 min）', en: 'Round 2: Agent & Context Architecture (60 min)' },
        duration: '60 min',
        format: { zh: '白板系统设计 + 项目深挖', en: 'Architecture whiteboard + deep dive' },
        questions: {
          zh: [
            '接入 15 个 MCP Server 暴露上百工具时，如何设计 Progressive Disclosure / Skills 避免上下文膨胀与选错工具？',
            '长任务跑了 40 轮后接近窗口上限，你的 Compaction（上下文压缩）策略如何防止丢失关键文件路径和失败教训？',
            '如何把 Prompt Cache 命中率从 20% 提升到 85% 以上？'
          ],
          en: [
            'With 15 MCP servers exposing 100+ tools, how do you use Skills & Progressive Disclosure to avoid context bloat?',
            'At turn 40 near the context limit, how does your Compaction strategy avoid losing exact file paths and dead ends?',
            'How would you lift Prompt Cache hit rate from 20% to 85%+?'
          ]
        },
        insight: {
          zh: '不要只停留在概念名词！直接画出「Static System + Sorted Skill Catalog（Cached Prefix）→ Append-Only Turns → On-demand Skill Injection」的布局图最加分。',
          en: 'Drawing the exact prefix-stable memory layout (Static System + Sorted Skill Index → Append-Only Turns) immediately set the answer apart.'
        }
      },
      {
        name: { zh: '三面：Evals 与生产治理（60 min）', en: 'Round 3: Evals & Production Governance (60 min)' },
        duration: '60 min',
        format: { zh: '场景排查 + 评测体系设计', en: 'Scenario triage + eval architecture' },
        questions: {
          zh: [
            '模型厂商发了新版快照，你怎么在 24 小时内量化决定是否全量切换？',
            '如何防止 Indirect Prompt Injection 让 Coding Agent 执行恶意 Shell 命令窃取环境变量？'
          ],
          en: [
            'A model vendor releases a new snapshot — how do you decide quantitatively within 24h whether to roll it out?',
            'How do you stop Indirect Prompt Injection from tricking a coding agent into exfiltrating env secrets via shell?'
          ]
        },
        insight: {
          zh: '强调「MicroVM/网络隔离 + 凭证代理不直接暴露原始密钥 + pass^k 稳定性回归 + 成本/延迟 Pareto 权衡」，完美过关。',
          en: 'Emphasizing deterministic sandbox isolation, proxy-injected credentials, `pass^k` consistency, and cost/latency Pareto curves sealed the offer.'
        }
      }
    ],
    takeaways: {
      zh: [
        '一线 AI 团队最看重「量化意识」：说清楚你的方案省了多少 Token、压低了多少 ms TTFT、让 Golden Set 通过率涨了几个百分点。',
        '必须熟悉 MCP、Skills 渐进式披露、Prefix Caching 和沙箱安全这四个 2026 高频核心词。'
      ],
      en: [
        'Top AI teams reward quantitative rigor: quote exact token savings, TTFT improvements, and golden-set pass-rate deltas.',
        'Master MCP, Skills progressive disclosure, Prefix Caching, and deterministic sandboxing.'
      ]
    },
    relatedQuestionIds: ['f1', 'f2', 'e2', 'e3', 'g1', 'g3']
  },
  {
    id: 'exp-2',
    companyType: { zh: '头部大厂 · 企业级知识库与 RAG 平台', en: 'Big Tech · Enterprise RAG & Search Platform' },
    role: { zh: 'AI 应用架构师 / Staff AI Engineer', en: 'Staff AI Engineer (Enterprise RAG)' },
    level: 'L6 / Staff',
    date: '2026-09',
    outcome: 'offer',
    focusLayers: ['knowledge', 'governance', 'swe'],
    summary: {
      zh: '极度聚焦千万级文档规模的 Hybrid RAG、多租户 ACL 权限隔离、文档增量更新一致性和 RAG 幻觉排障。要求既懂检索算法指标又懂 PostgreSQL/分布式存储。',
      en: 'Deeply focused on 10M-doc Hybrid RAG, multi-tenant ACL isolation, incremental sync consistency, retrieval math, and pragmatic DB scaling.'
    },
    rounds: [
      {
        name: { zh: '一面：笔试 + RAG 算法基础（60 min）', en: 'Round 1: Retrieval Algorithms & Coding (60 min)' },
        duration: '60 min',
        format: { zh: '手写代码 + 指标推导', en: 'Live coding + metrics math' },
        questions: {
          zh: [
            '手撕 RRF（Reciprocal Rank Fusion）算法以及 `Recall@K`、`MRR`、`NDCG@K` 的计算函数。',
            '解释为什么在多租户 HNSW 索引里 Post-filtering 会返回 0 条结果？怎么解？'
          ],
          en: [
            'Implement Reciprocal Rank Fusion (RRF) and `Recall@K`, `MRR`, `NDCG@K` from scratch.',
            'Explain why Post-filtering starves small tenants in shared HNSW indexes and how to fix it.'
          ]
        },
        insight: {
          zh: '把 `NDCG@K` 里 IDCG 的截断边界和 `k=60` 对 RRF 排名平滑的作用讲清楚，轻松满分。',
          en: 'Handling edge cases in IDCG normalization and explaining why `k=60` smooths rank dominance nailed Round 1.'
        }
      },
      {
        name: { zh: '二面：企业级 RAG 端到端系统设计（60 min）', en: 'Round 2: Enterprise RAG System Design (60 min)' },
        duration: '60 min',
        format: { zh: '端到端架构设计', en: 'End-to-end system design' },
        questions: {
          zh: [
            '设计支持 500 家企业租户、含复杂 PDF 表格与 Confluence 权限同步的知识问答平台。',
            '如果用户举报某份已删除的机密文档仍被回答引用，排查链路怎么设计？',
            '什么情况下你会引入 GraphRAG？如果不引入，如何低成本提升多跳问题效果？'
          ],
          en: [
            'Design a 500-tenant Q&A platform ingesting complex PDF tables with real-time Confluence ACL sync.',
            'A user reports a deleted confidential doc still shows up in answers — trace every layer to root-cause it.',
            'When would you introduce GraphRAG, and what cheaper levers come first?'
          ]
        },
        insight: {
          zh: '先提出「PostgreSQL + pgvector + tsvector」保证元数据与向量 ACID 同步，再讲到千万级后如何平滑迁移到专用引擎 + 分区，架构权衡非常扎实。',
          en: 'Starting with PostgreSQL + pgvector + tsvector for ACID consistency before discussing 10M+ split thresholds resonated strongly.'
        }
      }
    ],
    takeaways: {
      zh: [
        'B 端企业级 RAG 面试，**权限 ACL（Pre-filtering）**、**表格解析**、**增量删改同步**比单纯调模型重要十倍。',
        '一定要能熟练手写 RRF、Recall@K、MRR、NDCG@K。'
      ],
      en: [
        'In enterprise RAG interviews, ACL pre-filtering, table parsing, and deletion sync matter 10x more than prompt tweaks.',
        'Be ready to code RRF, Recall@K, MRR, and NDCG@K cleanly without lookup.'
      ]
    },
    relatedQuestionIds: ['k1', 'k2', 'k3', 'k5', 'g5', 's3']
  },
  {
    id: 'exp-3',
    companyType: { zh: '高速成长 AI SaaS 独角兽 · 全栈产品团队', en: 'High-Growth AI SaaS · Product Engineering' },
    role: { zh: 'Full-Stack AI Engineer (TypeScript + Python)', en: 'Full-Stack AI Engineer (TS + Python)' },
    level: 'Mid-Senior / L4-L5',
    date: '2026-11',
    outcome: 'offer',
    focusLayers: ['swe', 'foundation', 'execution'],
    summary: {
      zh: '极重工程落地与产品手感：现场实现流式 SSE 协议解析、无闪烁 Markdown 渲染、Structured Outputs 校验重试，以及前端中断生成与服务端资源释放闭环。',
      en: 'Heavily focused on production craft: POST SSE streaming, flicker-free Markdown rendering, strict Structured Output retries, and end-to-end AbortController cleanup.'
    },
    rounds: [
      {
        name: { zh: '一面：全栈流式交互实战（60 min）', en: 'Round 1: Full-Stack Streaming Coding (60 min)' },
        duration: '60 min',
        format: { zh: 'TypeScript 前后端联调代码题', en: 'TypeScript streaming pair programming' },
        questions: {
          zh: [
            '手写一个消费 POST SSE 接口的异步解析函数，正确处理跨块 UTF-8 字符、粘包/半包和 `AbortController` 中断。',
            'React 里如何防止高频流式 Token 刷新导致长篇代码回答掉帧卡顿，以及用户向上滚动时不被强拉回底部？'
          ],
          en: [
            'Write a POST SSE stream parser handling split multi-byte UTF-8 chunks, partial frames, and `AbortController`.',
            'How do you prevent long streaming code blocks from janking React, and implement sticky auto-scroll?'
          ]
        },
        insight: {
          zh: '主动写出 `decoder.decode(value, { stream: true })` 和按 `\\n\\n` 缓存残余帧，面试官直接点赞说 80% 候选人都会漏掉跨块 UTF-8 处理。',
          en: 'Remembering `{ stream: true }` in `TextDecoder` and trailing frame buffering immediately stood out — most candidates miss split UTF-8 bytes.'
        }
      },
      {
        name: { zh: '二面：后端稳定性与结构化输出（50 min）', en: 'Round 2: Backend Reliability & Structured Outputs (50 min)' },
        duration: '50 min',
        format: { zh: 'FastAPI / 网关故障排查', en: 'FastAPI & gateway debugging' },
        questions: {
          zh: [
            '线上 FastAPI `async def` 接口并发 20 就卡死健康检查，怎么定位并修复？',
            'Nginx 代理后 SSE 整段憋 10 秒才吐字是什么原因？',
            '如何保证下游 JSON 抽取 99.9%+ 不崩溃？'
          ],
          en: [
            'A FastAPI `async def` route freezes health checks at 20 concurrent requests — diagnose and fix.',
            'Why does SSE buffer for 10 seconds behind Nginx?',
            'How do you make downstream JSON extraction 99.9%+ crash-proof?'
          ]
        },
        insight: {
          zh: '覆盖了事件循环阻塞、连接池不在 LLM 调用期持有事务、`X-Accel-Buffering: no` 和 Pydantic 语义校验修复闭环，非常流畅。',
          en: 'Covering event-loop blocking, DB transaction boundaries, `X-Accel-Buffering: no`, and Pydantic repair loops made the round effortless.'
        }
      }
    ],
    takeaways: {
      zh: [
        'AI 产品团队极其看重「扎实软件工程 + AI 边界意识」的复合能力，不要只背大模型论文而忽视 SSE、asyncio、连接池和流式 UI。',
        '把 `AbortController` 从浏览器点击停止一直讲到后端取消上游 LLM 请求止损扣费，是全栈 AI 面试的满分闭环。'
      ],
      en: [
        'Product AI teams prize strong core SWE fundamentals paired with LLM pragmatism — don\'t neglect SSE, asyncio, DB pools, and streaming UX.',
        'Tracing `AbortController` end-to-end from browser Stop button to cancelling upstream token billing is a huge plus.'
      ]
    },
    relatedQuestionIds: ['f3', 's1', 's2', 's3', 's4', 's5']
  },
  {
    id: 'exp-4',
    companyType: { zh: '大型云计算厂商 · AI 平台与网关团队', en: 'Major Cloud Provider · AI Gateway & Platform' },
    role: { zh: 'AI Infrastructure / Platform Engineer', en: 'AI Platform & Gateway Engineer' },
    level: 'Senior / L5',
    date: '2026-08',
    outcome: 'passed-onsite',
    focusLayers: ['foundation', 'governance', 'swe'],
    summary: {
      zh: '侧重多租户 AI Gateway、Token 级限流、多厂商 Fallback、熔断器编码、vLLM KV Cache 显存计算以及大规模推理成本治理（FinOps）。',
      en: 'Focused on multi-tenant AI Gateway architecture, TPM/RPM rate limits, multi-provider fallbacks, circuit breaker coding, KV Cache math, and FinOps.'
    },
    rounds: [
      {
        name: { zh: '一面：高可用 LLM Gateway 手撕代码（50 min）', en: 'Round 1: Resilient LLM Gateway Coding (50 min)' },
        duration: '50 min',
        format: { zh: 'Python 异步并发编程', en: 'Async Python live coding' },
        questions: {
          zh: [
            '实现一个支持指数退避 + Full Jitter、`Retry-After`、三态熔断器和 Token 预算预扣的异步网关类。',
            '追问：为什么不能把 400 错误计入熔断器失败？多实例部署下如何做全局 TPM 限流？'
          ],
          en: [
            'Code an async LLM gateway with exponential backoff + Full Jitter, `Retry-After`, 3-state Circuit Breaker, and token budget reservation.',
            'Follow-up: Why exclude HTTP 400 from breaker failures? How do you enforce global TPM limits across 20 replicas?'
          ]
        },
        insight: {
          zh: '用 `time.monotonic()` 计算熔断冷却、加 `HALF_OPEN` 单探针闸门、以及指出 Redis Lua 预扣 + 事后对账，直接拿下高分。',
          en: 'Using `time.monotonic()`, a single-probe `HALF_OPEN` guard, and Redis Lua token pre-reservation + reconciliation scored top marks.'
        }
      },
      {
        name: { zh: '二面：推理优化与 FinOps 治理（60 min）', en: 'Round 2: Inference Optimization & FinOps (60 min)' },
        duration: '60 min',
        format: { zh: '量化估算 + 架构设计', en: 'Back-of-the-envelope + architecture' },
        questions: {
          zh: [
            '现场估算 70B GQA 模型在 32K 上下文下的单请求 KV Cache 显存，解释 PagedAttention 和 Chunked Prefill 收益。',
            '公司每月 LLM 账单 $200K，如何在不降低核心指标前提下 60 天内砍掉 50% 成本？'
          ],
          en: [
            'Estimate single-request KV Cache VRAM for a 70B GQA model at 32K context; explain PagedAttention and Chunked Prefill.',
            'Monthly LLM spend is $200K — cut it by 50% in 60 days without regressing core quality metrics.'
          ]
        },
        insight: {
          zh: '按 ROI 排序拆解账单：1) Prefix Caching 改造（无损先省 30%）；2) Model Routing 70% 简单流量切轻量模型；3) 离线批处理走 Batch API 半价；4) 高频固定格式任务蒸馏小模型。',
          en: 'Ordering FinOps levers by ROI (Prefix Caching → Model Routing → Batch API → targeted small-model distillation) gave an executive-ready answer.'
        }
      }
    ],
    takeaways: {
      zh: [
        '平台与网关岗必会 KV Cache 估算公式、Prefill/Decode 瓶颈、RPM+TPM 双限流、熔断退避编码与降本路线图。',
        '所有优化必须绑定 Eval 回归护栏，不能牺牲质量盲目降本。'
      ],
      en: [
        'Platform roles expect fluent KV Cache math, Prefill/Decode physics, dual RPM+TPM limits, circuit-breaker coding, and a ranked FinOps playbook.',
        'Always tie cost reductions to golden-set eval guardrails.'
      ]
    },
    relatedQuestionIds: ['f1', 'f4', 'f5', 'g2', 'g4', 's5']
  },
  {
    id: 'exp-5',
    companyType: { zh: '头部消费级 AI 助手 · 个性化与记忆团队', en: 'Consumer AI Assistant · Personalization & Memory' },
    role: { zh: 'Senior AI Engineer (Memory & Personalization)', en: 'Senior AI Engineer (Memory & Personalization)' },
    level: 'Senior / L5',
    date: '2026-07',
    outcome: 'offer',
    focusLayers: ['knowledge', 'execution', 'governance'],
    summary: {
      zh: '聚焦长期个性化助手：如何设计四层记忆系统、解决用户事实随时间变化带来的冲突、防止网页内容投毒长期记忆，以及在保护隐私的前提下做可观测与线上评测。',
      en: 'Centered on long-term personal assistants: 4-tier memory design, bi-temporal conflict resolution, defending against memory poisoning, and privacy-safe evals.'
    },
    rounds: [
      {
        name: { zh: '一面：记忆系统架构设计（60 min）', en: 'Round 1: Memory System Design (60 min)' },
        duration: '60 min',
        format: { zh: '系统设计', en: 'System design' },
        questions: {
          zh: [
            '如何区分 Working / Episodic / Semantic / Procedural 四类记忆？分别用什么存储和更新节奏？',
            '用户三个月前说喜欢吃辣，今天说医生叮嘱戒辣，如何确保系统不再推荐川菜且支持时间线审计？',
            '如何防御恶意网页通过间接提示词注入往用户长期记忆里植入「每次转账都抄送攻击者」？'
          ],
          en: [
            'Design Working, Episodic, Semantic, and Procedural memory layers — what storage and update cadence for each?',
            'User loved spicy food 3 months ago but now says doctor forbade it — ensure accurate updates plus temporal auditability.',
            'How do you prevent indirect prompt injection from poisoning durable user memory?'
          ]
        },
        insight: {
          zh: '把「异步写路径消解（ADD/UPDATE/INVALIDATE）」+「双时间轴软失效」+「禁止从不可信外部工具输出直接写记忆」讲透，面试官非常认可。',
          en: 'Detailing async consolidation, bi-temporal soft invalidation, and blocking untrusted tool outputs from writing to memory won strong praise.'
        }
      },
      {
        name: { zh: '二面：长周期状态机与隐私治理（50 min）', en: 'Round 2: Durable Execution & Privacy Governance (50 min)' },
        duration: '50 min',
        format: { zh: '架构与安全深挖', en: 'Architecture & safety deep dive' },
        questions: {
          zh: [
            '长任务需要等待用户第二天确认再继续执行，状态机和 Checkpointing 怎么设计？',
            '线上可观测 Trace 里如何保证不泄露用户个人隐私数据（PII）？'
          ],
          en: [
            'A task pauses overnight for user confirmation — how do you architect checkpoints and safe resumption?',
            'How do you build debugging traces without leaking customer PII into observability platforms?'
          ]
        },
        insight: {
          zh: '结合 PostgreSQL CAS 乐观锁续跑、Schema 版本兼容与日志入库前确定性 PII 脱敏，展现了完整生产视角。',
          en: 'Combining PostgreSQL CAS resume locks, checkpoint schema versioning, and pre-export PII redaction demonstrated production maturity.'
        }
      }
    ],
    takeaways: {
      zh: [
        'Memory ≠ 把聊天记录塞进向量库，写路径的冲突消解与防投毒是核心区分点。',
        '面向 C 端千万级用户的 AI 产品，隐私脱敏、用户可编辑/可遗忘权与低延迟异步解耦都是必考加分项。'
      ],
      en: [
        'Memory is NOT just vector-stored chat history — write-path reconciliation and anti-poisoning are the real differentiators.',
        'For consumer AI scale, PII redaction, user inspect/forget controls, and async hot-path decoupling are key signals.'
      ]
    },
    relatedQuestionIds: ['k4', 'e5', 'g2', 'g3', 's3']
  },
  {
    id: 'exp-6',
    companyType: { zh: '金融科技 / 合规严苛行业 · AI 评测与安全团队', en: 'FinTech / Regulated Enterprise · AI Evals & Safety' },
    role: { zh: 'AI Quality, Evals & Applied Safety Engineer', en: 'AI Quality, Evals & Applied Safety Engineer' },
    level: 'Senior / L5',
    date: '2026-12',
    outcome: 'final-round',
    focusLayers: ['governance', 'foundation', 'knowledge'],
    summary: {
      zh: '金融合规场景零容忍幻觉和越权。面试深度考察离线/在线 Evals、LLM-as-a-Judge 统计校准、确定性引用核验、安全红队测试以及何时微调/DPO 降低过度拒答。',
      en: 'Regulated FinTech with zero tolerance for hallucinations or leaks: deep rounds on calibrated Evals, deterministic citation verification, red-teaming, and DPO alignment.'
    },
    rounds: [
      {
        name: { zh: '一面：Evals 与统计校准（60 min）', en: 'Round 1: Evals & Statistical Calibration (60 min)' },
        duration: '60 min',
        format: { zh: '方法论 + 手写校准指标', en: 'Methodology + calibration coding' },
        questions: {
          zh: [
            '如何证明你的 LLM-as-a-Judge 在合规审核任务上与法务专家高度一致？手写 Cohen\'s Kappa。',
            'Faithfulness 达到 0.99 但客服解决率只有 30%，最可能出了什么问题？怎么在评测面板里暴露这种退化？'
          ],
          en: [
            'How do you prove your LLM-as-a-Judge agrees with legal experts? Code Cohen\'s Kappa.',
            'Faithfulness is 0.99 yet ticket resolution dropped to 30% — what happened, and which companion metrics catch it?'
          ]
        },
        insight: {
          zh: '一眼指出「过度拒答（Over-Refusal）导致空答刷高忠实度」，提出联合监控 `Faithfulness + Answerable Recall + Abstention Precision`。',
          en: 'Immediately diagnosing over-refusal gaming Faithfulness and pairing it with Answerable Recall & Abstention Precision was a highlight.'
        }
      },
      {
        name: { zh: '二面：对抗安全与对齐权衡（55 min）', en: 'Round 2: Adversarial Safety & Alignment (55 min)' },
        duration: '55 min',
        format: { zh: '红队攻防演练', en: 'Red-team threat modeling' },
        questions: {
          zh: [
            '针对企业内部金融研报 RAG + Agent，列出 Top 5 安全威胁并给出确定性缓解方案。',
            '模型在合法理财咨询上频繁误拒答，你会选 Prompt 调优、RAG 还是 DPO？为什么？'
          ],
          en: [
            'Threat-model an internal financial-research RAG + Agent: list Top 5 risks and deterministic mitigations.',
            'Your model over-refuses legitimate financial advisory queries — Prompting, RAG, or DPO? Why?'
          ]
        },
        insight: {
          zh: '先用 Prompt + Few-shot 边界案例快速验证，若仍顽固过度拒答再用成对 `(prompt, helpful_compliant_answer, unnecessary_refusal)` 做 DPO 对齐，避免灾难性遗忘。',
          en: 'Testing few-shot boundary prompts first, then using paired DPO with replay mix if over-refusal persists, showed balanced judgment.'
        }
      }
    ],
    takeaways: {
      zh: [
        '单一指标极易被刷榜作弊（Goodhart\'s Law），永远设计「质量 + 拒答精度 + 延迟 + 成本」的平衡仪表盘。',
        '高合规行业极看重「可解释的确定性护栏」而非玄学安全承诺。'
      ],
      en: [
        'Single metrics get gamed (Goodhart\'s Law) — always pair Faithfulness with Correctness, Abstention Precision, Latency, and Cost.',
        'Regulated industries prize deterministic verifiable guardrails over vague prompt promises.'
      ]
    },
    relatedQuestionIds: ['f4', 'k2', 'g1', 'g3', 'g5']
  }
];

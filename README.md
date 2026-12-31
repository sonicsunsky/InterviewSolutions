# AI 工程师面试通 | AI Interview Atlas

A structured, bilingual (**Chinese / English**) AI Engineer interview preparation platform covering the full 5-layer modern AI Engineering skill graph:

1. **Foundation Layer (基础层)**: LLM Internals, KV Cache / PagedAttention / Prompt Caching, Context Engineering, Structured Outputs, Fine-Tuning (LoRA / QLoRA / DPO / GRPO), Decoding & Quantization.
2. **Knowledge Layer (知识层)**: Production Hybrid RAG (Chunking, BM25 + Dense, RRF, Cross-Encoder Reranking), RAG Failure Triage, GraphRAG, 4-Tier Agent Memory Systems, HNSW / IVF-PQ & Multi-Tenant ACL Pre-filtering.
3. **Execution Layer (执行层)**: Deterministic Workflows vs ReAct / Plan-and-Execute / Multi-Agent, MCP (Model Context Protocol), Skills & Progressive Disclosure, Idempotent Tool Use & HITL Sandboxing, Long-Running Agent Checkpointing.
4. **Engineering & Governance Layer (工程化与治理层)**: Offline/Online Evals & Calibrated LLM-as-a-Judge, OpenTelemetry GenAI Observability, Direct/Indirect Prompt Injection Defense, FinOps / AI Gateway / Fallbacks, Quantitative RAG & Agent Metrics.
5. **Core Software Engineering Foundation (核心软件工程底座)**: Python `asyncio` / FastAPI, TypeScript / Zod & SSE Streaming Protocols, PostgreSQL + `pgvector` + Redis, Flicker-Free Streaming Markdown UI & `AbortController`, Resilient LLM Gateway Live Coding.

## Features

- **5-Layer Interactive Skill Graph**: Inspect interview weights, core competencies, and hire signals.
- **25 Production-Grade Deep-Dive Q&As (ZH/EN)**: Tested scope, interviewer intent, 30-second at-a-glance TL;DR, structured tables, copyable Python/TS/SQL snippets, follow-ups, pitfalls, and a self-test hide-answer toggle.
- **20 Written-Exam MCQs + 5-Layer Weakness Diagnostics**: Option-by-option explanations and accuracy breakdown per layer.
- **Active-Recall Flashcards**: Practice articulating answers under pressure and rate recall confidence.
- **6 Real-World Interview Debriefs (面经)**: Round-by-round breakdowns linked directly to full solutions.
- **4-Week Sprint Roadmap & Local Progress Persistence**: Mastery tracker, bookmarks, and study checklist saved locally.
- **Bilingual i18n & Static SEO**: Pre-rendered localized HTML pages per route & question, `hreflang` alternates, Open Graph, JSON-LD (`WebSite` / `QAPage`), `sitemap.xml`, and `robots.txt`.

## Local Development

```bash
bun install   # or npm install
npm run dev   # starts Vite dev server on http://localhost:5173
```

## Production Build & Server

```bash
npm run build # runs TypeScript check, Vite build, and static SEO generator
npm start     # serves dist/ via zero-dependency Node.js server on PORT (default 8080)
```

## Deployment

- **GitHub Pages**: Automatically built and deployed via `.github/workflows/deploy-pages.yml` on push to `main` (`VITE_BASE=/InterviewSolutions/`).
- **Google Cloud Run**: Zero-Dockerfile Node.js deployment listening on `PORT` (`server.js`).

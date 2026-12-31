import { useEffect } from 'react';
import type { InterviewQuestion, Lang, NavTab } from '../types';
import { buildRouteUrl } from '../utils/router';

interface SeoInput {
  lang: Lang;
  tab: NavTab;
  activeQuestion: InterviewQuestion | null;
}

function upsertMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

export function useSeo({ lang, tab, activeQuestion }: SeoInput) {
  useEffect(() => {
    const origin = window.location.origin;
    const isZh = lang === 'zh';

    let title = isZh
      ? 'AI 工程师面试通 | 大模型、RAG、Agent、MCP 与生产工程题库'
      : 'AI Interview Atlas | LLM, RAG, Agent, MCP & Production AI Engineering Prep';

    let description = isZh
      ? '系统覆盖大模型原理与 Context Engineering、RAG 与记忆系统、Agent 编排/MCP/Skills、评测治理与 Python/TypeScript 全栈工程的 AI 工程师高频真题与解析。'
      : 'Bilingual AI Engineer interview prep covering LLM internals & Context Engineering, RAG & Memory, Agent Orchestration/MCP/Skills, Evals & Governance, and Full-Stack SWE.';

    if (activeQuestion) {
      const qTitle = activeQuestion.title[lang];
      title = isZh ? `${qTitle} — AI 工程师面试通` : `${qTitle} — AI Interview Atlas`;
      description = activeQuestion.tldr[lang][0] || description;
    } else if (tab === 'questions') {
      title = isZh ? 'AI 工程师高频面试题库精讲 — AI 工程师面试通' : 'AI Engineer Interview Question Bank — AI Interview Atlas';
    } else if (tab === 'practice') {
      title = isZh ? 'AI 工程师笔试真题模拟与闪卡刷题 — AI 工程师面试通' : 'Written Mock Exam & Flashcards — AI Interview Atlas';
    } else if (tab === 'experiences') {
      title = isZh ? '一线 AI 工程师真实面经与轮次复盘 — AI 工程师面试通' : 'Real AI Engineer Interview Debriefs — AI Interview Atlas';
    } else if (tab === 'plan') {
      title = isZh ? '4 周 AI 工程师面试冲刺计划与进度 — AI 工程师面试通' : '4-Week AI Interview Study Plan & Progress — AI Interview Atlas';
    }

    document.documentElement.lang = isZh ? 'zh-CN' : 'en';
    document.title = title;

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', isZh ? 'zh_CN' : 'en_US');
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    const currentPath = buildRouteUrl({ lang, tab, questionId: activeQuestion?.id ?? null });
    const zhPath = buildRouteUrl({ lang: 'zh', tab, questionId: activeQuestion?.id ?? null });
    const enPath = buildRouteUrl({ lang: 'en', tab, questionId: activeQuestion?.id ?? null });

    upsertLink('canonical', `${origin}${currentPath}`);
    upsertLink('alternate', `${origin}${zhPath}`, 'zh-CN');
    upsertLink('alternate', `${origin}${enPath}`, 'en');
    upsertLink('alternate', `${origin}${zhPath}`, 'x-default');

    // Update JSON-LD structured data dynamically
    let jsonLdEl = document.getElementById('structured-data-jsonld') as HTMLScriptElement | null;
    if (!jsonLdEl) {
      jsonLdEl = document.createElement('script');
      jsonLdEl.id = 'structured-data-jsonld';
      jsonLdEl.type = 'application/ld+json';
      document.head.appendChild(jsonLdEl);
    }

    const structuredData = activeQuestion
      ? {
          '@context': 'https://schema.org',
          '@type': 'QAPage',
          mainEntity: {
            '@type': 'Question',
            name: activeQuestion.title[lang],
            text: activeQuestion.interviewerIntent[lang],
            answerCount: 1,
            acceptedAnswer: {
              '@type': 'Answer',
              text: activeQuestion.tldr[lang].join(' ')
            }
          }
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: isZh ? 'AI 工程师面试通' : 'AI Interview Atlas',
          url: `${origin}${currentPath}`,
          description,
          inLanguage: ['zh-CN', 'en']
        };

    jsonLdEl.textContent = JSON.stringify(structuredData);
  }, [lang, tab, activeQuestion]);
}

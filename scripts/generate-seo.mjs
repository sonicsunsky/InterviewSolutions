import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const DATA_DIR = path.join(ROOT, 'src', 'data');

const SITE_URL = (process.env.SITE_URL || 'https://sonicsunsky.github.io/InterviewSolutions').replace(/\/+$/, '');
const TODAY = new Date().toISOString().slice(0, 10);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractQuestionsFromSource() {
  const files = [
    'questions-foundation.ts',
    'questions-knowledge.ts',
    'questions-execution.ts',
    'questions-governance.ts',
    'questions-swe.ts'
  ];
  const items = [];

  for (const file of files) {
    const src = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
    const blocks = src.split(/\n  \{\n    id: '/).slice(1);
    for (const block of blocks) {
      const idMatch = block.match(/^([a-z0-9-]+)'/);
      const titleBlock = block.match(/title:\s*\{\s*zh:\s*'([^']+)'[\s\S]*?en:\s*'([^']+)'/);
      const tldrBlock = block.match(/tldr:\s*\{\s*zh:\s*\[\s*'([^']+)'[\s\S]*?en:\s*\[\s*'([^']+)'/);
      if (idMatch && titleBlock) {
        items.push({
          id: idMatch[1],
          titleZh: titleBlock[1].replace(/\\'/g, "'"),
          titleEn: titleBlock[2].replace(/\\'/g, "'"),
          descZh: tldrBlock ? tldrBlock[1].replace(/\\'/g, "'") : titleBlock[1],
          descEn: tldrBlock ? tldrBlock[2].replace(/\\'/g, "'") : titleBlock[2]
        });
      }
    }
  }
  return items;
}

function renderHtmlPage(template, { lang, title, description, canonicalUrl, zhUrl, enUrl, jsonLd }) {
  let html = template;
  html = html.replace(/<html lang="[^"]+">/, `<html lang="${lang === 'zh' ? 'zh-CN' : 'en'}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:locale"\s+content="[^"]+"\s*\/>/,
    `<meta property="og:locale" content="${lang === 'zh' ? 'zh_CN' : 'en_US'}" />`
  );
  html = html.replace(
    /<meta\s+property="og:locale:alternate"\s+content="[^"]+"\s*\/>/,
    `<meta property="og:locale:alternate" content="${lang === 'zh' ? 'en_US' : 'zh_CN'}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );

  const seoLinks = [
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `    <link rel="alternate" hreflang="zh-CN" href="${escapeHtml(zhUrl)}" />`,
    `    <link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />`,
    `    <link rel="alternate" hreflang="x-default" href="${escapeHtml(zhUrl)}" />`
  ].join('\n');

  html = html.replace('</head>', `${seoLinks}\n  </head>`);

  if (jsonLd) {
    html = html.replace(
      /<script type="application\/ld\+json" id="structured-data-jsonld">[\s\S]*?<\/script>/,
      `<script type="application/ld+json" id="structured-data-jsonld">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`
    );
  }

  return html;
}

function writeRouteHtml(relDir, html) {
  const targetDir = relDir ? path.join(DIST, relDir) : DIST;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function main() {
  const indexPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html not found — run vite build first');
  }

  const baseTemplate = fs.readFileSync(indexPath, 'utf8');
  const questions = extractQuestionsFromSource();
  const sitemapEntries = [];

  const staticPages = [
    {
      pathZh: '',
      pathEn: 'en',
      titleZh: 'AI 工程师面试通 | AI Engineer Interview Atlas — 大模型、RAG、Agent、MCP 与生产工程题库',
      titleEn: 'AI Interview Atlas | Modern AI Engineer Interview Prep — LLM, RAG, Agents, MCP & Evals',
      descZh: '专为 AI 工程师打造的面试题库与面经平台，覆盖大模型原理与 Context Engineering、RAG 与记忆系统、Agent 编排/MCP/Skills、评测治理与 Python/TypeScript 全栈工程。',
      descEn: 'Structured bilingual AI Engineer interview handbook spanning LLM Internals & Context Engineering, RAG & Memory, Agent Orchestration / MCP / Skills, Evals & Governance, and Core SWE.',
      priority: '1.0'
    },
    {
      pathZh: 'questions',
      pathEn: 'en/questions',
      titleZh: 'AI 工程师高频面试题库精讲 — AI 工程师面试通',
      titleEn: 'AI Engineer Interview Question Bank — AI Interview Atlas',
      descZh: '25 道生产级 AI 工程师高频笔面试真题精讲，含考察知识点、30 秒答题框架、Python/TS/SQL 代码与连环追问。',
      descEn: '25 production-grade AI Engineer Q&As with tested knowledge scope, 30-second answer frameworks, Python/TS/SQL code, and follow-ups.',
      priority: '0.9'
    },
    {
      pathZh: 'practice',
      pathEn: 'en/practice',
      titleZh: 'AI 工程师笔试真题模拟与闪卡刷题 — AI 工程师面试通',
      titleEn: 'AI Engineer Written Exam & Flashcards — AI Interview Atlas',
      descZh: '20 道 AI 工程师高频笔试模拟与逐项排错解析，搭配主动回忆闪卡与五大能力层薄弱点诊断。',
      descEn: '20 realistic written-exam MCQs with option-by-option explanations, 5-layer diagnostics, and active-recall flashcards.',
      priority: '0.85'
    },
    {
      pathZh: 'experiences',
      pathEn: 'en/experiences',
      titleZh: '一线 AI 工程师真实面经与轮次复盘 — AI 工程师面试通',
      titleEn: 'Real-World AI Engineer Interview Debriefs — AI Interview Atlas',
      descZh: '一线 AI 独角兽、大厂 RAG/Agent 平台、全栈 AI SaaS 与 FinTech 合规团队完整轮次真题与拿 Offer 复盘。',
      descEn: 'Round-by-round AI Engineer interview debriefs across AI labs, big tech RAG/Agent platforms, AI SaaS, and FinTech.',
      priority: '0.85'
    },
    {
      pathZh: 'plan',
      pathEn: 'en/plan',
      titleZh: '4 周 AI 工程师面试冲刺路线图 — AI 工程师面试通',
      titleEn: '4-Week AI Engineer Interview Study Plan — AI Interview Atlas',
      descZh: '按五大能力层拆解的 4 周 AI 工程师系统刷题计划，支持掌握度追踪与收藏夹管理。',
      descEn: 'Structured 4-week AI Engineer interview preparation sprint with mastery progress tracking and bookmarks.',
      priority: '0.75'
    }
  ];

  const makeUrl = (p) => (p ? `${SITE_URL}/${p}` : `${SITE_URL}/`);

  for (const page of staticPages) {
    const zhUrl = makeUrl(page.pathZh);
    const enUrl = makeUrl(page.pathEn);

    const zhHtml = renderHtmlPage(baseTemplate, {
      lang: 'zh',
      title: page.titleZh,
      description: page.descZh,
      canonicalUrl: zhUrl,
      zhUrl,
      enUrl
    });
    writeRouteHtml(page.pathZh, zhHtml);

    const enHtml = renderHtmlPage(baseTemplate, {
      lang: 'en',
      title: page.titleEn,
      description: page.descEn,
      canonicalUrl: enUrl,
      zhUrl,
      enUrl
    });
    writeRouteHtml(page.pathEn, enHtml);

    sitemapEntries.push({ zhUrl, enUrl, priority: page.priority });
  }

  for (const q of questions) {
    const pathZh = `questions/${q.id}`;
    const pathEn = `en/questions/${q.id}`;
    const zhUrl = makeUrl(pathZh);
    const enUrl = makeUrl(pathEn);

    const zhHtml = renderHtmlPage(baseTemplate, {
      lang: 'zh',
      title: `${q.titleZh} — AI 工程师面试通`,
      description: q.descZh,
      canonicalUrl: zhUrl,
      zhUrl,
      enUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'QAPage',
        mainEntity: {
          '@type': 'Question',
          name: q.titleZh,
          answerCount: 1,
          acceptedAnswer: { '@type': 'Answer', text: q.descZh }
        }
      }
    });
    writeRouteHtml(pathZh, zhHtml);

    const enHtml = renderHtmlPage(baseTemplate, {
      lang: 'en',
      title: `${q.titleEn} — AI Interview Atlas`,
      description: q.descEn,
      canonicalUrl: enUrl,
      zhUrl,
      enUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'QAPage',
        mainEntity: {
          '@type': 'Question',
          name: q.titleEn,
          answerCount: 1,
          acceptedAnswer: { '@type': 'Answer', text: q.descEn }
        }
      }
    });
    writeRouteHtml(pathEn, enHtml);

    sitemapEntries.push({ zhUrl, enUrl, priority: '0.8' });
  }

  // SPA fallback 404.html for GitHub Pages
  fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));

  // Build bilingual sitemap.xml with hreflang links
  const urlNodes = sitemapEntries
    .flatMap(({ zhUrl, enUrl, priority }) => [
      `  <url>
    <loc>${escapeHtml(zhUrl)}</loc>
    <lastmod>${TODAY}</lastmod>
    <priority>${priority}</priority>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${escapeHtml(zhUrl)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(zhUrl)}" />
  </url>`,
      `  <url>
    <loc>${escapeHtml(enUrl)}</loc>
    <lastmod>${TODAY}</lastmod>
    <priority>${priority}</priority>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${escapeHtml(zhUrl)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(zhUrl)}" />
  </url>`
    ])
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlNodes}
</urlset>
`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST, 'robots.txt'), robotsTxt, 'utf8');

  console.log(
    `SEO build complete: generated ${staticPages.length * 2 + questions.length * 2} static HTML routes, 404.html, sitemap.xml (${sitemapEntries.length * 2} URLs), and robots.txt.`
  );
}

main();

import type { Difficulty, Lang, NavTab, QuestionType } from '../types';

export const UI_TEXT = {
  brand: {
    title: { zh: 'AI 工程师面试通', en: 'AI Interview Atlas' },
    subtitle: { zh: '全栈 AI 工程师笔面试知识图谱与精讲', en: 'Full-Stack AI Engineer Interview Prep' }
  },
  nav: {
    roadmap: { zh: '知识图谱', en: 'Skill Graph' },
    questions: { zh: '题库精讲', en: 'Question Bank' },
    practice: { zh: '刷题实战', en: 'Practice & Quiz' },
    experiences: { zh: '高频面经', en: 'Debriefs' },
    plan: { zh: '复习进度', en: 'Study Plan' }
  } satisfies Record<NavTab, { zh: string; en: string }>,
  hero: {
    title: {
      zh: '系统攻克 AI 工程师面试：从原理到生产架构',
      en: 'Master the Modern AI Engineer Interview — From Internals to Production'
    },
    description: {
      zh: '围绕大模型原理与 Context Engineering、RAG 与记忆系统、Agent 编排 / MCP / Skills、评测治理与核心软件工程五大层次，提供结构化高频真题、一目了然的答题框架、笔试模拟与真实面经复盘。',
      en: 'A structured preparation handbook spanning LLM internals & Context Engineering, RAG & memory, Agent orchestration / MCP / Skills, production evals & governance, and core software engineering — complete with at-a-glance answers, written exams, flashcards, and real interview debriefs.'
    },
    ctaPrimary: { zh: '开始刷核心题库', en: 'Browse Question Bank' },
    ctaSecondary: { zh: '立即进行笔试自测', en: 'Take Written Mock' },
    stats: {
      questions: { zh: '深度精讲真题', en: 'Deep-Dive Q&As' },
      quizzes: { zh: '笔试实战题', en: 'Written Test Items' },
      experiences: { zh: '一线面经复盘', en: 'Real Debriefs' },
      mastery: { zh: '当前掌握度', en: 'Your Mastery' }
    }
  },
  difficulty: {
    L1: { zh: 'L1 基础夯实', en: 'L1 Core' },
    L2: { zh: 'L2 工程进阶', en: 'L2 Applied' },
    L3: { zh: 'L3 生产架构', en: 'L3 Production' }
  } satisfies Record<Difficulty, { zh: string; en: string }>,
  questionType: {
    concept: { zh: '原理深挖', en: 'Deep Concept' },
    'system-design': { zh: '系统设计', en: 'System Design' },
    coding: { zh: '手撕代码', en: 'Live Coding' },
    debugging: { zh: '生产排障', en: 'Troubleshooting' },
    written: { zh: '笔试高频', en: 'Written Exam' }
  } satisfies Record<QuestionType, { zh: string; en: string }>,
  common: {
    allLayers: { zh: '全部五大层次', en: 'All 5 Layers' },
    allDifficulties: { zh: '全部难度', en: 'All Levels' },
    allTypes: { zh: '全部题型', en: 'All Formats' },
    highFreq: { zh: '高频必考', en: 'High Freq' },
    mediumFreq: { zh: '常考加分', en: 'Frequent' },
    searchPlaceholder: {
      zh: '搜索知识点、题干或关键词（如 KV Cache、MCP、Hybrid RAG、SSE、pgvector）...',
      en: 'Search topics, questions, or keywords (e.g. KV Cache, MCP, Hybrid RAG, SSE, pgvector)...'
    },
    onlyBookmarked: { zh: '仅看收藏', en: 'Bookmarked' },
    onlyUnmastered: { zh: '仅看未掌握', en: 'Unmastered' },
    mastered: { zh: '已掌握', en: 'Mastered' },
    markMastered: { zh: '标记已掌握', en: 'Mark Mastered' },
    bookmark: { zh: '收藏', en: 'Bookmark' },
    bookmarked: { zh: '已收藏', en: 'Saved' },
    readMinutes: { zh: '分钟精读', en: 'min read' },
    backToList: { zh: '返回题库列表', en: 'Back to Questions' },
    copyCode: { zh: '复制代码', en: 'Copy Code' },
    copied: { zh: '已复制', en: 'Copied' },
    hideAnswer: { zh: '隐藏解析（自测模式）', en: 'Hide Answer (Self-Test)' },
    showAnswer: { zh: '展开完整解析与代码', en: 'Reveal Full Analysis & Code' },
    noResults: { zh: '没有找到匹配的题目，试试放宽筛选条件。', en: 'No matching questions found. Try adjusting filters.' },
    resetFilters: { zh: '重置筛选', en: 'Reset Filters' },
    viewQuestions: { zh: '查看本层高频真题', en: 'Practice Layer Questions' },
    interviewWeight: { zh: '面试考察占比', en: 'Interview Weight' },
    evaluationSignals: { zh: '面试官核心考察信号（Pass 标准）', en: 'Interviewer Hire Signals' },
    testedPoints: { zh: '考察知识点与范围', en: 'Knowledge Scope Tested' },
    interviewerIntent: { zh: '面试官真正想听什么', en: 'What the Interviewer Looks For' },
    tldrTitle: { zh: '30 秒核心答题框架（一目了然）', en: '30-Second Core Answer (At a Glance)' },
    deepDiveTitle: { zh: '分层深度解析思路', en: 'Structured Deep-Dive Breakdown' },
    codeTitle: { zh: '生产级代码示例', en: 'Production Code Example' },
    followUpTitle: { zh: '面试官高频连环追问', en: 'High-Frequency Follow-Up Questions' },
    pitfallsTitle: { zh: '常见踩坑与扣分点', en: 'Common Pitfalls to Avoid' },
    prevQuestion: { zh: '上一题', en: 'Previous' },
    nextQuestion: { zh: '下一题', en: 'Next' },
    themeLight: { zh: '切换浅色', en: 'Light' },
    themeDark: { zh: '切换深色', en: 'Dark' },
    questionsCount: { zh: '道精讲题', en: 'questions' }
  },
  practice: {
    modeQuiz: { zh: '笔试真题模拟', en: 'Written Exam Mode' },
    modeFlashcards: { zh: '主动回忆闪卡', en: 'Active-Recall Flashcards' },
    quizIntro: {
      zh: '模拟一线大厂与 AI 独角兽笔试单选与生产场景题，每题附带「正确思路 + 干扰项逐一排错」，完成后自动生成五大维度薄弱点诊断。',
      en: 'Practice realistic AI engineer written exam questions with option-by-option explanations and automatic 5-layer weakness diagnostics.'
    },
    flashcardIntro: {
      zh: '先看题干与考察范围，口述你的答题结构，再翻面核对 30 秒核心要点并自评熟练度，强化面试临场表达。',
      en: 'Read the prompt and tested scope, speak your answer structure aloud, then flip to check the core rubric and rate recall confidence.'
    },
    filterLayer: { zh: '按知识层筛选', en: 'Filter by Layer' },
    resetQuiz: { zh: '重新作答', en: 'Reset Answers' },
    scoreSummary: { zh: '当前正确率', en: 'Current Accuracy' },
    answeredCount: { zh: '已答题目', en: 'Answered' },
    correctLabel: { zh: '回答正确', en: 'Correct' },
    incorrectLabel: { zh: '回答有误，查看解析', en: 'Incorrect — Review Explanation' },
    optionBreakdown: { zh: '各选项逐一拆解', en: 'Option-by-Option Breakdown' },
    layerDiagnostics: { zh: '五大能力层诊断', en: '5-Layer Diagnostic' },
    flipCard: { zh: '翻转核对标准答案要点', en: 'Flip to Check Core Points' },
    hideCard: { zh: '翻回题干', en: 'Flip Back to Question' },
    openFullDetail: { zh: '查看本题完整代码与深度解析', en: 'Open Full Deep-Dive & Code' },
    rateRecall: { zh: '自评掌握程度', en: 'Rate Your Recall' },
    confidenceHard: { zh: '生疏（需重学）', en: 'Needs Review' },
    confidenceMedium: { zh: '模糊（需强化）', en: 'Partial Recall' },
    confidenceEasy: { zh: '熟练（可秒答）', en: 'Interview Ready' }
  },
  experiences: {
    title: { zh: '真实 AI 工程师面试复盘与高频面经', en: 'Real-World AI Engineer Interview Debriefs' },
    subtitle: {
      zh: '拆解大厂基模应用团队、Agent 平台、AI Coding 初创与企业级 RAG 团队的完整面试轮次、考察侧重点、真题还原与拿 Offer 关键。',
      en: 'Round-by-round breakdowns across AI labs, big tech Agent platforms, AI DevTools startups, and enterprise RAG teams — with direct links to full solutions.'
    },
    roundsTitle: { zh: '完整面试轮次还原', en: 'Round-by-Round Breakdown' },
    takeawaysTitle: { zh: '复盘与上岸建议', en: 'Key Takeaways for Candidates' },
    linkedQuestions: { zh: '关联核心精讲题（点击直达解析）', en: 'Linked Deep-Dive Questions' },
    outcomeLabels: {
      offer: { zh: '已拿 Offer', en: 'Offer Received' },
      'passed-onsite': { zh: '通过终面', en: 'Passed Onsite' },
      'final-round': { zh: '终面复盘', en: 'Final Round Debrief' }
    }
  },
  plan: {
    title: { zh: '个人掌握度追踪与 4 周冲刺路线图', en: 'Mastery Tracker & 4-Week Prep Roadmap' },
    subtitle: {
      zh: '你的刷题进度、收藏清单与复习计划自动保存在浏览器本地，随时继续冲刺。',
      en: 'Your mastery status, bookmarks, and checklist are automatically saved locally in your browser.'
    },
    layerProgress: { zh: '五大知识层掌握度', en: 'Mastery by Knowledge Layer' },
    bookmarksTitle: { zh: '我的收藏夹', en: 'Bookmarked Questions' },
    noBookmarks: { zh: '暂无收藏题目。在题库中点击「收藏」可将薄弱题加入此处重点复习。', en: 'No bookmarked questions yet. Save tough questions from the bank to review them here.' },
    roadmapTitle: { zh: '4 周 AI 工程师面试冲刺计划', en: '4-Week AI Engineer Sprint Plan' },
    resetProgress: { zh: '清空本地进度', en: 'Reset Local Progress' },
    resetConfirm: { zh: '确定清空所有已掌握标记、收藏、笔试记录和学习清单吗？', en: 'Clear all mastery progress, bookmarks, quiz answers, and checklist items?' }
  },
  footer: {
    tagline: {
      zh: '面向 AI 工程师的开源结构化面试题库，支持中英双语切换与离线复习。',
      en: 'Structured bilingual interview handbook for production AI engineers.'
    },
    copyright: {
      zh: '持续更新 · 覆盖 Context Engineering / RAG / Agent / MCP / Skills / 评测治理 / 全栈工程',
      en: 'Covering Context Engineering · RAG & Memory · Agents / MCP / Skills · Evals & Governance · Full-Stack SWE'
    }
  }
} as const;

export function t(text: { zh: string; en: string }, lang: Lang): string {
  return text[lang];
}

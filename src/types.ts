export type Lang = 'zh' | 'en';

export interface LocalizedText {
  zh: string;
  en: string;
}

export interface LocalizedList {
  zh: string[];
  en: string[];
}

export type LayerId = 'foundation' | 'knowledge' | 'execution' | 'governance' | 'swe';

export type Difficulty = 'L1' | 'L2' | 'L3';

export type QuestionType = 'concept' | 'system-design' | 'coding' | 'debugging' | 'written';

export type NavTab = 'roadmap' | 'questions' | 'practice' | 'experiences' | 'plan';

export interface SkillNode {
  name: LocalizedText;
  summary: LocalizedText;
  subskills: string[];
}

export interface KnowledgeLayer {
  id: LayerId;
  order: number;
  badge: LocalizedText;
  title: LocalizedText;
  shortTitle: LocalizedText;
  tagline: LocalizedText;
  interviewWeight: number;
  accentColor: string;
  coreTopics: SkillNode[];
  evaluationSignals: LocalizedList;
}

export interface ComparisonTable {
  headers: LocalizedList;
  rows: Array<{
    zh: string[];
    en: string[];
  }>;
}

export interface AnswerSection {
  heading: LocalizedText;
  body: LocalizedText;
  bullets?: LocalizedList;
  table?: ComparisonTable;
}

export interface InterviewQuestion {
  id: string;
  layerId: LayerId;
  difficulty: Difficulty;
  type: QuestionType;
  frequency: 'high' | 'medium';
  readMinutes: number;
  title: LocalizedText;
  tags: string[];
  testedPoints: LocalizedList;
  interviewerIntent: LocalizedText;
  tldr: LocalizedList;
  sections: AnswerSection[];
  codeExample?: {
    language: string;
    title: LocalizedText;
    code: string;
  };
  followUps: Array<{
    q: LocalizedText;
    a: LocalizedText;
  }>;
  pitfalls: LocalizedList;
}

export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface QuizQuestion {
  id: string;
  layerId: LayerId;
  difficulty: Difficulty;
  prompt: LocalizedText;
  codeSnippet?: string;
  options: Array<{
    key: OptionKey;
    text: LocalizedText;
  }>;
  correctKey: OptionKey;
  explanation: LocalizedText;
  optionReasons: Record<OptionKey, LocalizedText>;
}

export interface InterviewRound {
  name: LocalizedText;
  duration: string;
  format: LocalizedText;
  questions: LocalizedList;
  insight: LocalizedText;
}

export interface InterviewExperience {
  id: string;
  companyType: LocalizedText;
  role: LocalizedText;
  level: string;
  date: string;
  outcome: 'offer' | 'passed-onsite' | 'final-round';
  focusLayers: LayerId[];
  summary: LocalizedText;
  rounds: InterviewRound[];
  takeaways: LocalizedList;
  relatedQuestionIds: string[];
}

export interface StudyTask {
  id: string;
  text: LocalizedText;
  layerId: LayerId;
}

export interface StudyWeek {
  week: number;
  title: LocalizedText;
  goal: LocalizedText;
  tasks: StudyTask[];
}

export type FlashcardConfidence = 'hard' | 'medium' | 'easy';

export interface UserProgress {
  masteredIds: string[];
  bookmarkedIds: string[];
  completedPlanTaskIds: string[];
  quizAnswers: Record<string, OptionKey>;
  flashcardRatings: Record<string, FlashcardConfidence>;
}

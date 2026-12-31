import { KNOWLEDGE_LAYERS, STUDY_PLAN } from './layers';
import { FOUNDATION_QUESTIONS } from './questions-foundation';
import { KNOWLEDGE_QUESTIONS } from './questions-knowledge';
import { EXECUTION_QUESTIONS } from './questions-execution';
import { GOVERNANCE_QUESTIONS } from './questions-governance';
import { SWE_QUESTIONS } from './questions-swe';
import { QUIZ_QUESTIONS } from './quizzes';
import { INTERVIEW_EXPERIENCES } from './experiences';
import type { InterviewQuestion, KnowledgeLayer, LayerId } from '../types';

export { KNOWLEDGE_LAYERS, STUDY_PLAN, QUIZ_QUESTIONS, INTERVIEW_EXPERIENCES };

export const ALL_QUESTIONS: InterviewQuestion[] = [
  ...FOUNDATION_QUESTIONS,
  ...KNOWLEDGE_QUESTIONS,
  ...EXECUTION_QUESTIONS,
  ...GOVERNANCE_QUESTIONS,
  ...SWE_QUESTIONS
];

export const LAYER_MAP: Record<LayerId, KnowledgeLayer> = KNOWLEDGE_LAYERS.reduce(
  (acc, layer) => {
    acc[layer.id] = layer;
    return acc;
  },
  {} as Record<LayerId, KnowledgeLayer>
);

export const QUESTION_MAP: Record<string, InterviewQuestion> = ALL_QUESTIONS.reduce(
  (acc, q) => {
    acc[q.id] = q;
    return acc;
  },
  {} as Record<string, InterviewQuestion>
);

import { useCallback, useEffect, useState } from 'react';
import type { FlashcardConfidence, OptionKey, UserProgress } from '../types';

const STORAGE_KEY = 'ai_interview_atlas_progress_v1';

const EMPTY_PROGRESS: UserProgress = {
  masteredIds: [],
  bookmarkedIds: [],
  completedPlanTaskIds: [],
  quizAnswers: {},
  flashcardRatings: {}
};

function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      completedPlanTaskIds: Array.isArray(parsed.completedPlanTaskIds) ? parsed.completedPlanTaskIds : [],
      quizAnswers: parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {},
      flashcardRatings: parsed.flashcardRatings && typeof parsed.flashcardRatings === 'object' ? parsed.flashcardRatings : {}
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }, [progress]);

  const toggleMastered = useCallback((id: string) => {
    setProgress((prev) => {
      const exists = prev.masteredIds.includes(id);
      return {
        ...prev,
        masteredIds: exists ? prev.masteredIds.filter((x) => x !== id) : [...prev.masteredIds, id]
      };
    });
  }, []);

  const toggleBookmarked = useCallback((id: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      return {
        ...prev,
        bookmarkedIds: exists ? prev.bookmarkedIds.filter((x) => x !== id) : [...prev.bookmarkedIds, id]
      };
    });
  }, []);

  const togglePlanTask = useCallback((taskId: string) => {
    setProgress((prev) => {
      const exists = prev.completedPlanTaskIds.includes(taskId);
      return {
        ...prev,
        completedPlanTaskIds: exists
          ? prev.completedPlanTaskIds.filter((x) => x !== taskId)
          : [...prev.completedPlanTaskIds, taskId]
      };
    });
  }, []);

  const setQuizAnswer = useCallback((quizId: string, option: OptionKey) => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: { ...prev.quizAnswers, [quizId]: option }
    }));
  }, []);

  const resetQuizAnswers = useCallback(() => {
    setProgress((prev) => ({ ...prev, quizAnswers: {} }));
  }, []);

  const rateFlashcard = useCallback((questionId: string, confidence: FlashcardConfidence) => {
    setProgress((prev) => {
      const masteredIds =
        confidence === 'easy' && !prev.masteredIds.includes(questionId)
          ? [...prev.masteredIds, questionId]
          : prev.masteredIds;
      return {
        ...prev,
        masteredIds,
        flashcardRatings: { ...prev.flashcardRatings, [questionId]: confidence }
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(EMPTY_PROGRESS);
  }, []);

  return {
    progress,
    toggleMastered,
    toggleBookmarked,
    togglePlanTask,
    setQuizAnswer,
    resetQuizAnswers,
    rateFlashcard,
    resetAllProgress
  };
}

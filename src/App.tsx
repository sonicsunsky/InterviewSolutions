import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  ClipboardCheck,
  FileText,
  Globe,
  Layers,
  Moon,
  Sun
} from 'lucide-react';
import { QUESTION_MAP } from './data';
import { t, UI_TEXT } from './i18n/translations';
import { useProgress } from './hooks/useProgress';
import { useSeo } from './hooks/useSeo';
import { buildRouteUrl, parseRoute, type RouteState } from './utils/router';
import { RoadmapView } from './components/RoadmapView';
import { QuestionBankView } from './components/QuestionBankView';
import { PracticeView } from './components/PracticeView';
import { ExperiencesView } from './components/ExperiencesView';
import { StudyPlanView } from './components/StudyPlanView';
import type { Lang, LayerId, NavTab } from './types';

function detectInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem('ai_interview_atlas_lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function detectInitialTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem('ai_interview_atlas_theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseRoute(window.location.pathname, detectInitialLang())
  );
  const [selectedLayer, setSelectedLayer] = useState<LayerId | 'all'>('all');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => detectInitialTheme());

  const {
    progress,
    toggleMastered,
    toggleBookmarked,
    togglePlanTask,
    setQuizAnswer,
    resetQuizAnswers,
    rateFlashcard,
    resetAllProgress
  } = useProgress();

  const activeQuestion = route.questionId ? QUESTION_MAP[route.questionId] ?? null : null;

  useSeo({ lang: route.lang, tab: route.tab, activeQuestion });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('ai_interview_atlas_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem('ai_interview_atlas_lang', route.lang);
    } catch {
      // ignore
    }
  }, [route.lang]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname, detectInitialLang()));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((next: RouteState) => {
    setRoute(next);
    const url = buildRouteUrl(next);
    if (window.location.pathname !== url) {
      window.history.pushState(null, '', url);
    }
  }, []);

  const handleTabChange = (tab: NavTab) => {
    navigate({ lang: route.lang, tab, questionId: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLang = () => {
    const nextLang: Lang = route.lang === 'zh' ? 'en' : 'zh';
    navigate({ ...route, lang: nextLang });
  };

  const handleOpenQuestion = (id: string | null) => {
    navigate({ lang: route.lang, tab: 'questions', questionId: id });
  };

  const handleExploreLayer = (layerId: LayerId) => {
    setSelectedLayer(layerId);
    navigate({ lang: route.lang, tab: 'questions', questionId: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{ id: NavTab; icon: typeof Layers }> = [
    { id: 'roadmap', icon: Layers },
    { id: 'questions', icon: BookOpen },
    { id: 'practice', icon: ClipboardCheck },
    { id: 'experiences', icon: FileText },
    { id: 'plan', icon: CheckSquare }
  ];

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <button
            id="brand-home-btn"
            type="button"
            className="brand-btn"
            onClick={() => handleTabChange('roadmap')}
          >
            <span className="brand-mark" aria-hidden="true">
              AI
            </span>
            <span>
              <span className="brand-title">{t(UI_TEXT.brand.title, route.lang)}</span>
              <span className="brand-sub">{t(UI_TEXT.brand.subtitle, route.lang)}</span>
            </span>
          </button>

          <nav className="main-nav" aria-label="Primary navigation">
            {navItems.map(({ id, icon: Icon }) => (
              <button
                key={id}
                id={`nav-${id}`}
                type="button"
                className={`nav-item ${route.tab === id ? 'active' : ''}`}
                aria-current={route.tab === id ? 'page' : undefined}
                onClick={() => handleTabChange(id)}
              >
                <Icon size={15} />
                {t(UI_TEXT.nav[id], route.lang)}
              </button>
            ))}
          </nav>

          <div className="header-controls">
            <button
              id="btn-lang-toggle"
              type="button"
              className="control-btn"
              onClick={handleToggleLang}
              aria-label="Switch language between Chinese and English"
            >
              <Globe size={14} />
              {route.lang === 'zh' ? 'EN' : '中文'}
            </button>

            <button
              id="btn-theme-toggle"
              type="button"
              className="control-btn"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle color theme"
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              {theme === 'light'
                ? t(UI_TEXT.common.themeDark, route.lang)
                : t(UI_TEXT.common.themeLight, route.lang)}
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          {route.tab === 'roadmap' && (
            <RoadmapView
              lang={route.lang}
              masteredIds={progress.masteredIds}
              onExploreLayer={handleExploreLayer}
              onStartQuiz={() => handleTabChange('practice')}
              onBrowseAllQuestions={() => {
                setSelectedLayer('all');
                handleTabChange('questions');
              }}
            />
          )}

          {route.tab === 'questions' && (
            <QuestionBankView
              lang={route.lang}
              selectedLayer={selectedLayer}
              onSelectLayer={setSelectedLayer}
              activeQuestion={activeQuestion}
              onOpenQuestion={handleOpenQuestion}
              masteredIds={progress.masteredIds}
              bookmarkedIds={progress.bookmarkedIds}
              onToggleMastered={toggleMastered}
              onToggleBookmarked={toggleBookmarked}
            />
          )}

          {route.tab === 'practice' && (
            <PracticeView
              lang={route.lang}
              quizAnswers={progress.quizAnswers}
              flashcardRatings={progress.flashcardRatings}
              onAnswerQuiz={setQuizAnswer}
              onResetQuiz={resetQuizAnswers}
              onRateFlashcard={rateFlashcard}
              onOpenQuestion={handleOpenQuestion}
            />
          )}

          {route.tab === 'experiences' && (
            <ExperiencesView lang={route.lang} onOpenQuestion={handleOpenQuestion} />
          )}

          {route.tab === 'plan' && (
            <StudyPlanView
              lang={route.lang}
              progress={progress}
              onTogglePlanTask={togglePlanTask}
              onOpenQuestion={handleOpenQuestion}
              onExploreLayer={handleExploreLayer}
              onResetAll={resetAllProgress}
            />
          )}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>{t(UI_TEXT.footer.tagline, route.lang)}</div>
          <div>{t(UI_TEXT.footer.copyright, route.lang)}</div>
        </div>
      </footer>
    </div>
  );
}

export default App;

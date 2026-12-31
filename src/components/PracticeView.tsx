import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  RotateCcw,
  XCircle
} from 'lucide-react';
import { ALL_QUESTIONS, KNOWLEDGE_LAYERS, LAYER_MAP, QUIZ_QUESTIONS } from '../data';
import { t, UI_TEXT } from '../i18n/translations';
import type { FlashcardConfidence, Lang, LayerId, OptionKey } from '../types';

interface PracticeViewProps {
  lang: Lang;
  quizAnswers: Record<string, OptionKey>;
  flashcardRatings: Record<string, FlashcardConfidence>;
  onAnswerQuiz: (quizId: string, opt: OptionKey) => void;
  onResetQuiz: () => void;
  onRateFlashcard: (questionId: string, confidence: FlashcardConfidence) => void;
  onOpenQuestion: (id: string) => void;
}

export function PracticeView({
  lang,
  quizAnswers,
  flashcardRatings,
  onAnswerQuiz,
  onResetQuiz,
  onRateFlashcard,
  onOpenQuestion
}: PracticeViewProps) {
  const [mode, setMode] = useState<'quiz' | 'flashcards'>('quiz');
  const [layerFilter, setLayerFilter] = useState<LayerId | 'all'>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const visibleQuizzes = useMemo(
    () =>
      layerFilter === 'all'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.layerId === layerFilter),
    [layerFilter]
  );

  const visibleFlashcards = useMemo(
    () =>
      layerFilter === 'all'
        ? ALL_QUESTIONS
        : ALL_QUESTIONS.filter((q) => q.layerId === layerFilter),
    [layerFilter]
  );

  const safeCardIdx = Math.min(cardIndex, Math.max(0, visibleFlashcards.length - 1));
  const currentCard = visibleFlashcards[safeCardIdx];

  const answeredTotal = Object.keys(quizAnswers).length;
  const correctTotal = QUIZ_QUESTIONS.filter(
    (q) => quizAnswers[q.id] && quizAnswers[q.id] === q.correctKey
  ).length;
  const accuracy = answeredTotal > 0 ? Math.round((correctTotal / answeredTotal) * 100) : 0;

  return (
    <div>
      <div className="section-head">
        <div>
          <h1 className="section-title">
            {lang === 'zh' ? '刷题实战：笔试真题模拟 & 主动回忆闪卡' : 'Practice Lab: Written Mock Exam & Active-Recall Flashcards'}
          </h1>
          <p className="section-sub">
            {mode === 'quiz' ? t(UI_TEXT.practice.quizIntro, lang) : t(UI_TEXT.practice.flashcardIntro, lang)}
          </p>
        </div>

        <div className="mode-switch" role="tablist" aria-label="Practice mode">
          <button
            id="practice-mode-quiz"
            type="button"
            className={`mode-tab ${mode === 'quiz' ? 'active' : ''}`}
            onClick={() => setMode('quiz')}
          >
            <ClipboardCheck size={15} />
            {t(UI_TEXT.practice.modeQuiz, lang)} ({QUIZ_QUESTIONS.length})
          </button>
          <button
            id="practice-mode-flashcards"
            type="button"
            className={`mode-tab ${mode === 'flashcards' ? 'active' : ''}`}
            onClick={() => setMode('flashcards')}
          >
            <Layers size={15} />
            {t(UI_TEXT.practice.modeFlashcards, lang)} ({ALL_QUESTIONS.length})
          </button>
        </div>
      </div>

      <div className="filter-pills" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={`filter-pill ${layerFilter === 'all' ? 'active' : ''}`}
          onClick={() => {
            setLayerFilter('all');
            setCardIndex(0);
            setFlipped(false);
          }}
        >
          {t(UI_TEXT.common.allLayers, lang)}
        </button>
        {KNOWLEDGE_LAYERS.map((layer) => (
          <button
            key={layer.id}
            type="button"
            className={`filter-pill ${layerFilter === layer.id ? 'active' : ''}`}
            onClick={() => {
              setLayerFilter(layer.id);
              setCardIndex(0);
              setFlipped(false);
            }}
          >
            0{layer.order} · {t(layer.shortTitle, lang)}
          </button>
        ))}
      </div>

      {mode === 'quiz' ? (
        <div>
          <div className="quiz-summary-bar">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {t(UI_TEXT.practice.answeredCount, lang)}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700 }}>
                  {answeredTotal} / {QUIZ_QUESTIONS.length}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {t(UI_TEXT.practice.scoreSummary, lang)}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 20,
                    fontWeight: 700,
                    color: accuracy >= 80 ? 'var(--accent-ink)' : 'var(--text-primary)'
                  }}
                >
                  {answeredTotal > 0 ? `${accuracy}% (${correctTotal}/${answeredTotal})` : '—'}
                </div>
              </div>
            </div>

            {answeredTotal > 0 && (
              <button
                id="btn-reset-quiz"
                type="button"
                className="btn-ghost"
                onClick={onResetQuiz}
              >
                <RotateCcw size={14} />
                {t(UI_TEXT.practice.resetQuiz, lang)}
              </button>
            )}
          </div>

          <div className="quiz-diag-grid" aria-label={t(UI_TEXT.practice.layerDiagnostics, lang)}>
            {KNOWLEDGE_LAYERS.map((layer) => {
              const qs = QUIZ_QUESTIONS.filter((q) => q.layerId === layer.id);
              const ans = qs.filter((q) => quizAnswers[q.id]);
              const ok = qs.filter((q) => quizAnswers[q.id] === q.correctKey);
              const pct = ans.length > 0 ? Math.round((ok.length / ans.length) * 100) : 0;

              return (
                <div key={layer.id} className="diag-card">
                  <div className="diag-label">{t(layer.shortTitle, lang)}</div>
                  <div className="diag-score" style={{ color: layer.accentColor }}>
                    {ok.length}/{qs.length} {ans.length > 0 ? `(${pct}%)` : ''}
                  </div>
                  <div className="arch-bar-track" style={{ marginTop: 8 }}>
                    <div
                      className="arch-bar-fill"
                      style={{
                        width: `${(ok.length / Math.max(1, qs.length)) * 100}%`,
                        background: layer.accentColor
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {visibleQuizzes.map((qz, idx) => {
            const layer = LAYER_MAP[qz.layerId];
            const picked = quizAnswers[qz.id];
            const isCorrect = picked === qz.correctKey;

            return (
              <article key={qz.id} id={`quiz-card-${qz.id}`} className="quiz-card">
                <div className="meta-badges">
                  <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>
                    #{idx + 1}
                  </span>
                  <span className="badge">
                    <span className="layer-dot" style={{ background: layer.accentColor }} />
                    {t(layer.shortTitle, lang)}
                  </span>
                  <span className="badge">{t(UI_TEXT.difficulty[qz.difficulty], lang)}</span>
                </div>

                <h2 className="quiz-prompt">{t(qz.prompt, lang)}</h2>

                <div className="quiz-options">
                  {qz.options.map((opt) => {
                    let cls = 'quiz-option';
                    if (picked) {
                      if (opt.key === qz.correctKey) cls += ' opt-correct';
                      else if (opt.key === picked) cls += ' opt-wrong';
                    }
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        className={cls}
                        onClick={() => onAnswerQuiz(qz.id, opt.key)}
                      >
                        <span className="opt-letter">{opt.key}</span>
                        <span>{t(opt.text, lang)}</span>
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div className="quiz-explain-box">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 7,
                        fontWeight: 700,
                        marginBottom: 8,
                        color: isCorrect ? 'var(--success-ink)' : 'var(--danger-ink)'
                      }}
                    >
                      {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                      {isCorrect
                        ? t(UI_TEXT.practice.correctLabel, lang)
                        : `${t(UI_TEXT.practice.incorrectLabel, lang)} (${qz.correctKey})`}
                    </div>
                    <p style={{ margin: '0 0 10px', color: 'var(--text-primary)' }}>
                      {t(qz.explanation, lang)}
                    </p>
                    <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 4 }}>
                      {t(UI_TEXT.practice.optionBreakdown, lang)}
                    </div>
                    <ul className="option-reasons">
                      {(['A', 'B', 'C', 'D'] as OptionKey[]).map((key) => (
                        <li key={key}>
                          <strong>{key}:</strong> {t(qz.optionReasons[key], lang)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        currentCard && (
          <div className="flashcard-stage">
            <div className="flashcard-surface">
              <div className="meta-badges" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>
                    {safeCardIdx + 1} / {visibleFlashcards.length}
                  </span>
                  <span className="badge">
                    <span
                      className="layer-dot"
                      style={{ background: LAYER_MAP[currentCard.layerId].accentColor }}
                    />
                    {t(LAYER_MAP[currentCard.layerId].shortTitle, lang)}
                  </span>
                  <span className="badge">{t(UI_TEXT.difficulty[currentCard.difficulty], lang)}</span>
                </div>

                {flashcardRatings[currentCard.id] && (
                  <span className="badge badge-mastered">
                    {flashcardRatings[currentCard.id] === 'easy'
                      ? t(UI_TEXT.practice.confidenceEasy, lang)
                      : flashcardRatings[currentCard.id] === 'medium'
                        ? t(UI_TEXT.practice.confidenceMedium, lang)
                        : t(UI_TEXT.practice.confidenceHard, lang)}
                  </span>
                )}
              </div>

              <h2 className="detail-title" style={{ marginTop: 14 }}>
                {t(currentCard.title, lang)}
              </h2>

              <div className="callout-panel" style={{ marginBottom: 18 }}>
                <div className="callout-heading">{t(UI_TEXT.common.testedPoints, lang)}</div>
                <ul>
                  {currentCard.testedPoints[lang].map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>

              {!flipped ? (
                <button
                  id="btn-flip-flashcard"
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setFlipped(true)}
                >
                  {t(UI_TEXT.practice.flipCard, lang)}
                </button>
              ) : (
                <div>
                  <div className="tldr-box" style={{ marginTop: 0 }}>
                    <div className="tldr-title">{t(UI_TEXT.common.tldrTitle, lang)}</div>
                    <ul className="tldr-list">
                      {currentCard.tldr[lang].map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                    {t(UI_TEXT.practice.rateRecall, lang)}
                  </div>
                  <div className="confidence-row">
                    <button
                      type="button"
                      className={`btn-ghost ${flashcardRatings[currentCard.id] === 'hard' ? 'active-state' : ''}`}
                      onClick={() => onRateFlashcard(currentCard.id, 'hard')}
                    >
                      {t(UI_TEXT.practice.confidenceHard, lang)}
                    </button>
                    <button
                      type="button"
                      className={`btn-ghost ${flashcardRatings[currentCard.id] === 'medium' ? 'active-state' : ''}`}
                      onClick={() => onRateFlashcard(currentCard.id, 'medium')}
                    >
                      {t(UI_TEXT.practice.confidenceMedium, lang)}
                    </button>
                    <button
                      type="button"
                      className={`btn-primary`}
                      onClick={() => onRateFlashcard(currentCard.id, 'easy')}
                    >
                      <CheckCircle2 size={15} />
                      {t(UI_TEXT.practice.confidenceEasy, lang)}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onOpenQuestion(currentCard.id)}
                    >
                      <BookOpen size={15} />
                      {t(UI_TEXT.practice.openFullDetail, lang)}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="detail-footer-nav">
              <button
                type="button"
                className="btn-secondary"
                disabled={safeCardIdx === 0}
                onClick={() => {
                  setCardIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
              >
                <ArrowLeft size={15} />
                {t(UI_TEXT.common.prevQuestion, lang)}
              </button>

              <button
                type="button"
                className="btn-ghost"
                onClick={() => setFlipped((f) => !f)}
              >
                {flipped ? t(UI_TEXT.practice.hideCard, lang) : t(UI_TEXT.practice.flipCard, lang)}
              </button>

              <button
                type="button"
                className="btn-primary"
                disabled={safeCardIdx >= visibleFlashcards.length - 1}
                onClick={() => {
                  setCardIndex((i) => Math.min(visibleFlashcards.length - 1, i + 1));
                  setFlipped(false);
                }}
              >
                {t(UI_TEXT.common.nextQuestion, lang)}
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

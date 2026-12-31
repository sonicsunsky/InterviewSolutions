import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  Lightbulb,
  Search,
  Target
} from 'lucide-react';
import { ALL_QUESTIONS, KNOWLEDGE_LAYERS, LAYER_MAP } from '../data';
import { t, UI_TEXT } from '../i18n/translations';
import type { Difficulty, InterviewQuestion, Lang, LayerId, QuestionType } from '../types';

interface QuestionBankViewProps {
  lang: Lang;
  selectedLayer: LayerId | 'all';
  onSelectLayer: (layer: LayerId | 'all') => void;
  activeQuestion: InterviewQuestion | null;
  onOpenQuestion: (id: string | null) => void;
  masteredIds: string[];
  bookmarkedIds: string[];
  onToggleMastered: (id: string) => void;
  onToggleBookmarked: (id: string) => void;
}

export function QuestionBankView({
  lang,
  selectedLayer,
  onSelectLayer,
  activeQuestion,
  onOpenQuestion,
  masteredIds,
  bookmarkedIds,
  onToggleMastered,
  onToggleBookmarked
}: QuestionBankViewProps) {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [qType, setQType] = useState<QuestionType | 'all'>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [hideAnswer, setHideAnswer] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return ALL_QUESTIONS.filter((q) => {
      if (selectedLayer !== 'all' && q.layerId !== selectedLayer) return false;
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
      if (qType !== 'all' && q.type !== qType) return false;
      if (onlyBookmarked && !bookmarkedIds.includes(q.id)) return false;
      if (onlyUnmastered && masteredIds.includes(q.id)) return false;
      if (!query) return true;
      const hay = [
        q.title.zh,
        q.title.en,
        ...q.tags,
        ...q.testedPoints.zh,
        ...q.testedPoints.en,
        ...q.tldr.zh,
        ...q.tldr.en
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(query);
    });
  }, [search, selectedLayer, difficulty, qType, onlyBookmarked, onlyUnmastered, bookmarkedIds, masteredIds]);

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
  };

  if (activeQuestion) {
    const layer = LAYER_MAP[activeQuestion.layerId];
    const isMastered = masteredIds.includes(activeQuestion.id);
    const isBookmarked = bookmarkedIds.includes(activeQuestion.id);
    const currentIndex = ALL_QUESTIONS.findIndex((q) => q.id === activeQuestion.id);
    const prevQ = currentIndex > 0 ? ALL_QUESTIONS[currentIndex - 1] : null;
    const nextQ = currentIndex >= 0 && currentIndex < ALL_QUESTIONS.length - 1 ? ALL_QUESTIONS[currentIndex + 1] : null;

    return (
      <div>
        <div className="detail-topbar">
          <button
            id="btn-back-to-questions"
            type="button"
            className="btn-ghost"
            onClick={() => {
              setHideAnswer(false);
              onOpenQuestion(null);
            }}
          >
            <ArrowLeft size={15} />
            {t(UI_TEXT.common.backToList, lang)}
          </button>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              id="btn-toggle-self-test"
              type="button"
              className={`btn-ghost ${hideAnswer ? 'active-state' : ''}`}
              onClick={() => setHideAnswer((prev) => !prev)}
            >
              {hideAnswer ? <Eye size={15} /> : <EyeOff size={15} />}
              {hideAnswer ? t(UI_TEXT.common.showAnswer, lang) : t(UI_TEXT.common.hideAnswer, lang)}
            </button>

            <button
              id="btn-detail-bookmark"
              type="button"
              className={`btn-ghost ${isBookmarked ? 'active-state' : ''}`}
              onClick={() => onToggleBookmarked(activeQuestion.id)}
            >
              <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
              {isBookmarked ? t(UI_TEXT.common.bookmarked, lang) : t(UI_TEXT.common.bookmark, lang)}
            </button>

            <button
              id="btn-detail-mastered"
              type="button"
              className={isMastered ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onToggleMastered(activeQuestion.id)}
            >
              <CheckCircle2 size={15} />
              {isMastered ? t(UI_TEXT.common.mastered, lang) : t(UI_TEXT.common.markMastered, lang)}
            </button>
          </div>
        </div>

        <article className="detail-article">
          <div className="meta-badges">
            <span className="badge">
              <span className="layer-dot" style={{ background: layer.accentColor }} />
              {t(layer.shortTitle, lang)}
            </span>
            <span className="badge">{t(UI_TEXT.difficulty[activeQuestion.difficulty], lang)}</span>
            <span className="badge">{t(UI_TEXT.questionType[activeQuestion.type], lang)}</span>
            {activeQuestion.frequency === 'high' && (
              <span className="badge badge-high">
                <Flame size={12} />
                {t(UI_TEXT.common.highFreq, lang)}
              </span>
            )}
            <span className="badge">
              <Clock size={12} />
              {activeQuestion.readMinutes} {t(UI_TEXT.common.readMinutes, lang)}
            </span>
          </div>

          <h1 className="detail-title">{t(activeQuestion.title, lang)}</h1>

          <div className="chip-row" style={{ marginBottom: 18 }}>
            {activeQuestion.tags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>

          <div className="intent-grid">
            <div className="callout-panel">
              <div className="callout-heading">
                <Target size={15} style={{ color: layer.accentColor }} />
                {t(UI_TEXT.common.testedPoints, lang)}
              </div>
              <ul>
                {activeQuestion.testedPoints[lang].map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>

            <div className="callout-panel">
              <div className="callout-heading">
                <Lightbulb size={15} style={{ color: layer.accentColor }} />
                {t(UI_TEXT.common.interviewerIntent, lang)}
              </div>
              <p>{t(activeQuestion.interviewerIntent, lang)}</p>
            </div>
          </div>

          {hideAnswer ? (
            <div className="callout-panel" style={{ textAlign: 'center', padding: '36px 20px' }}>
              <p style={{ marginBottom: 14, fontWeight: 600 }}>
                {lang === 'zh'
                  ? '自测模式已开启：请先尝试口述或白板写出你的 30 秒核心框架与工程权衡，再展开核对解析。'
                  : 'Self-test mode active: structure your 30-second answer and trade-offs first, then reveal the solution.'}
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setHideAnswer(false)}
              >
                <Eye size={16} />
                {t(UI_TEXT.common.showAnswer, lang)}
              </button>
            </div>
          ) : (
            <>
              <section className="tldr-box" aria-labelledby="tldr-heading">
                <h2 id="tldr-heading" className="tldr-title">
                  <Lightbulb size={17} />
                  {t(UI_TEXT.common.tldrTitle, lang)}
                </h2>
                <ul className="tldr-list">
                  {activeQuestion.tldr[lang].map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </section>

              {activeQuestion.sections.map((section) => (
                <section key={section.heading.en} className="answer-section">
                  <h2>{t(section.heading, lang)}</h2>
                  <p>{t(section.body, lang)}</p>
                  {section.bullets && (
                    <ul>
                      {section.bullets[lang].map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {section.table && (
                    <div className="data-table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            {section.table.headers[lang].map((h) => (
                              <th key={h}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, idx) => (
                            <tr key={idx}>
                              {row[lang].map((cell, cIdx) => (
                                <td key={cIdx}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}

              {activeQuestion.codeExample && (
                <section className="code-card" aria-label="Production code example">
                  <div className="code-card-head">
                    <div>
                      <Code2 size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                      <span className="code-lang">{activeQuestion.codeExample.language}</span>
                      <span>{t(activeQuestion.codeExample.title, lang)}</span>
                    </div>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() =>
                        handleCopyCode(activeQuestion.id, activeQuestion.codeExample!.code)
                      }
                    >
                      {copiedId === activeQuestion.id ? <Check size={13} /> : <Copy size={13} />}
                      {copiedId === activeQuestion.id
                        ? t(UI_TEXT.common.copied, lang)
                        : t(UI_TEXT.common.copyCode, lang)}
                    </button>
                  </div>
                  <pre className="code-pre">
                    <code>{activeQuestion.codeExample.code}</code>
                  </pre>
                </section>
              )}

              <section className="answer-section">
                <h2>
                  <HelpCircle size={17} style={{ verticalAlign: '-3px', marginRight: 7 }} />
                  {t(UI_TEXT.common.followUpTitle, lang)}
                </h2>
                <div className="followup-list">
                  {activeQuestion.followUps.map((fu) => (
                    <div key={fu.q.en} className="followup-item">
                      <p className="followup-q">Q: {t(fu.q, lang)}</p>
                      <p className="followup-a">A: {t(fu.a, lang)}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="pitfall-box">
                <h3 className="pitfall-title">
                  <AlertTriangle size={16} />
                  {t(UI_TEXT.common.pitfallsTitle, lang)}
                </h3>
                <ul className="pitfall-list">
                  {activeQuestion.pitfalls[lang].map((pitfall) => (
                    <li key={pitfall}>{pitfall}</li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </article>

        <nav className="detail-footer-nav" aria-label="Question navigation">
          {prevQ ? (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setHideAnswer(false);
                onOpenQuestion(prevQ.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <ArrowLeft size={15} />
              {t(UI_TEXT.common.prevQuestion, lang)}
            </button>
          ) : (
            <span />
          )}

          {nextQ && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setHideAnswer(false);
                onOpenQuestion(nextQ.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {t(UI_TEXT.common.nextQuestion, lang)}
              <ArrowRight size={15} />
            </button>
          )}
        </nav>
      </div>
    );
  }

  return (
    <div>
      <div className="section-head">
        <div>
          <h1 className="section-title">
            {lang === 'zh' ? 'AI 工程师高频面试题库精讲' : 'AI Engineer Interview Question Bank'}
          </h1>
          <p className="section-sub">
            {lang === 'zh'
              ? `共 ${ALL_QUESTIONS.length} 道生产级深度真题，每题配备考察范围、30 秒答题框架、生产代码、连环追问与避坑指南。`
              : `${ALL_QUESTIONS.length} production-grade questions with tested scope, 30-second answer frameworks, code snippets, follow-ups, and pitfalls.`}
          </p>
        </div>
        <span className="weight-pill">
          {filtered.length} / {ALL_QUESTIONS.length} {t(UI_TEXT.common.questionsCount, lang)}
        </span>
      </div>

      <div className="filter-bar">
        <div className="search-row">
          <div className="search-input-wrap">
            <Search size={16} className="search-icon" />
            <input
              id="question-search-input"
              type="search"
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(UI_TEXT.common.searchPlaceholder, lang)}
              aria-label={t(UI_TEXT.common.searchPlaceholder, lang)}
            />
          </div>

          <select
            id="filter-difficulty"
            className="select-input"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty | 'all')}
            aria-label="Filter by difficulty"
          >
            <option value="all">{t(UI_TEXT.common.allDifficulties, lang)}</option>
            <option value="L1">{t(UI_TEXT.difficulty.L1, lang)}</option>
            <option value="L2">{t(UI_TEXT.difficulty.L2, lang)}</option>
            <option value="L3">{t(UI_TEXT.difficulty.L3, lang)}</option>
          </select>

          <select
            id="filter-type"
            className="select-input"
            value={qType}
            onChange={(e) => setQType(e.target.value as QuestionType | 'all')}
            aria-label="Filter by question format"
          >
            <option value="all">{t(UI_TEXT.common.allTypes, lang)}</option>
            <option value="concept">{t(UI_TEXT.questionType.concept, lang)}</option>
            <option value="system-design">{t(UI_TEXT.questionType['system-design'], lang)}</option>
            <option value="coding">{t(UI_TEXT.questionType.coding, lang)}</option>
            <option value="debugging">{t(UI_TEXT.questionType.debugging, lang)}</option>
            <option value="written">{t(UI_TEXT.questionType.written, lang)}</option>
          </select>

          <button
            type="button"
            className={`btn-ghost ${onlyBookmarked ? 'active-state' : ''}`}
            onClick={() => setOnlyBookmarked((v) => !v)}
          >
            <Bookmark size={14} />
            {t(UI_TEXT.common.onlyBookmarked, lang)}
          </button>

          <button
            type="button"
            className={`btn-ghost ${onlyUnmastered ? 'active-state' : ''}`}
            onClick={() => setOnlyUnmastered((v) => !v)}
          >
            {t(UI_TEXT.common.onlyUnmastered, lang)}
          </button>
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by knowledge layer">
          <button
            type="button"
            className={`filter-pill ${selectedLayer === 'all' ? 'active' : ''}`}
            onClick={() => onSelectLayer('all')}
          >
            {t(UI_TEXT.common.allLayers, lang)}
          </button>
          {KNOWLEDGE_LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              className={`filter-pill ${selectedLayer === layer.id ? 'active' : ''}`}
              onClick={() => onSelectLayer(layer.id)}
            >
              0{layer.order} · {t(layer.shortTitle, lang)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 14 }}>
            {t(UI_TEXT.common.noResults, lang)}
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSearch('');
              setDifficulty('all');
              setQType('all');
              setOnlyBookmarked(false);
              setOnlyUnmastered(false);
              onSelectLayer('all');
            }}
          >
            {t(UI_TEXT.common.resetFilters, lang)}
          </button>
        </div>
      ) : (
        <div className="question-list">
          {filtered.map((q) => {
            const layer = LAYER_MAP[q.layerId];
            const isMastered = masteredIds.includes(q.id);
            const isBookmarked = bookmarkedIds.includes(q.id);

            return (
              <article
                key={q.id}
                id={`question-card-${q.id}`}
                className="question-row"
                onClick={() => {
                  onOpenQuestion(q.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="question-row-main">
                  <div className="meta-badges">
                    <span className="badge">
                      <span className="layer-dot" style={{ background: layer.accentColor }} />
                      {t(layer.shortTitle, lang)}
                    </span>
                    <span className="badge">{t(UI_TEXT.difficulty[q.difficulty], lang)}</span>
                    <span className="badge">{t(UI_TEXT.questionType[q.type], lang)}</span>
                    {q.frequency === 'high' && (
                      <span className="badge badge-high">
                        <Flame size={12} />
                        {t(UI_TEXT.common.highFreq, lang)}
                      </span>
                    )}
                    {isMastered && (
                      <span className="badge badge-mastered">
                        <CheckCircle2 size={12} />
                        {t(UI_TEXT.common.mastered, lang)}
                      </span>
                    )}
                  </div>

                  <h2 className="question-row-title">{t(q.title, lang)}</h2>
                  <p className="question-row-preview">{q.tldr[lang][0]}</p>

                  <div className="chip-row">
                    {q.tags.map((tag) => (
                      <span key={tag} className="chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="question-row-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className={`btn-ghost ${isBookmarked ? 'active-state' : ''}`}
                    onClick={() => onToggleBookmarked(q.id)}
                  >
                    <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} />
                    {isBookmarked ? t(UI_TEXT.common.bookmarked, lang) : t(UI_TEXT.common.bookmark, lang)}
                  </button>
                  <button
                    type="button"
                    className={`btn-ghost ${isMastered ? 'active-state' : ''}`}
                    onClick={() => onToggleMastered(q.id)}
                  >
                    <CheckCircle2 size={14} />
                    {isMastered ? t(UI_TEXT.common.mastered, lang) : t(UI_TEXT.common.markMastered, lang)}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

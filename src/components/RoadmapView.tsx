import { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Layers, Target } from 'lucide-react';
import { ALL_QUESTIONS, INTERVIEW_EXPERIENCES, KNOWLEDGE_LAYERS, QUIZ_QUESTIONS } from '../data';
import { t, UI_TEXT } from '../i18n/translations';
import type { Lang, LayerId } from '../types';

interface RoadmapViewProps {
  lang: Lang;
  masteredIds: string[];
  onExploreLayer: (layerId: LayerId) => void;
  onStartQuiz: () => void;
  onBrowseAllQuestions: () => void;
}

export function RoadmapView({
  lang,
  masteredIds,
  onExploreLayer,
  onStartQuiz,
  onBrowseAllQuestions
}: RoadmapViewProps) {
  const [focusedLayer, setFocusedLayer] = useState<LayerId | 'all'>('all');

  const masteredCount = masteredIds.length;
  const totalQuestions = ALL_QUESTIONS.length;
  const masteryPct = totalQuestions > 0 ? Math.round((masteredCount / totalQuestions) * 100) : 0;

  const visibleLayers =
    focusedLayer === 'all'
      ? KNOWLEDGE_LAYERS
      : KNOWLEDGE_LAYERS.filter((layer) => layer.id === focusedLayer);

  return (
    <div>
      <section className="hero-section" aria-labelledby="hero-heading">
        <div className="hero-grid">
          <div>
            <h1 id="hero-heading" className="hero-title">
              {t(UI_TEXT.hero.title, lang)}
            </h1>
            <p className="hero-desc">{t(UI_TEXT.hero.description, lang)}</p>
            <div className="hero-actions">
              <button
                id="hero-cta-questions"
                type="button"
                className="btn-primary"
                onClick={onBrowseAllQuestions}
              >
                {t(UI_TEXT.hero.ctaPrimary, lang)}
                <ArrowRight size={16} />
              </button>
              <button
                id="hero-cta-quiz"
                type="button"
                className="btn-secondary"
                onClick={onStartQuiz}
              >
                {t(UI_TEXT.hero.ctaSecondary, lang)}
              </button>
            </div>
          </div>

          <div className="hero-stats" aria-label="Platform metrics">
            <div className="stat-tile">
              <div className="stat-value">{totalQuestions}</div>
              <div className="stat-label">{t(UI_TEXT.hero.stats.questions, lang)}</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">{QUIZ_QUESTIONS.length}</div>
              <div className="stat-label">{t(UI_TEXT.hero.stats.quizzes, lang)}</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">{INTERVIEW_EXPERIENCES.length}</div>
              <div className="stat-label">{t(UI_TEXT.hero.stats.experiences, lang)}</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">{masteryPct}%</div>
              <div className="stat-label">
                {t(UI_TEXT.hero.stats.mastery, lang)} ({masteredCount}/{totalQuestions})
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="skill-graph-heading">
        <div className="section-head">
          <div>
            <h2 id="skill-graph-heading" className="section-title">
              <Layers size={19} style={{ verticalAlign: '-3px', marginRight: 8 }} />
              {lang === 'zh'
                ? 'AI 工程师五层完整知识与技能图谱'
                : 'Complete 5-Layer AI Engineer Knowledge & Skill Graph'}
            </h2>
            <p className="section-sub">
              {lang === 'zh'
                ? '点击任意层级快速聚焦考察重点，或直接进入该层高频真题开始练习。'
                : 'Select any layer to inspect core competencies and hire signals, or jump directly into its interview questions.'}
            </p>
          </div>
          {focusedLayer !== 'all' && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setFocusedLayer('all')}
            >
              {t(UI_TEXT.common.allLayers, lang)}
            </button>
          )}
        </div>

        <div className="architecture-strip" role="tablist" aria-label="Knowledge Layers">
          {KNOWLEDGE_LAYERS.map((layer) => {
            const layerQs = ALL_QUESTIONS.filter((q) => q.layerId === layer.id);
            const done = layerQs.filter((q) => masteredIds.includes(q.id)).length;
            const pct = layerQs.length > 0 ? Math.round((done / layerQs.length) * 100) : 0;
            const isSelected = focusedLayer === layer.id;

            return (
              <button
                key={layer.id}
                id={`arch-step-${layer.id}`}
                type="button"
                className={`arch-step ${isSelected ? 'selected' : ''}`}
                onClick={() => setFocusedLayer(isSelected ? 'all' : layer.id)}
              >
                <div className="arch-step-num">
                  0{layer.order} · {layer.interviewWeight}%
                </div>
                <div className="arch-step-name">{t(layer.shortTitle, lang)}</div>
                <div className="arch-bar-track">
                  <div
                    className="arch-bar-fill"
                    style={{ width: `${pct}%`, background: layer.accentColor }}
                  />
                </div>
                <div className="arch-step-meta">
                  <span>
                    {done}/{layerQs.length} {lang === 'zh' ? '已掌握' : 'done'}
                  </span>
                  <span>{pct}%</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="layers-stack">
          {visibleLayers.map((layer) => {
            const layerQs = ALL_QUESTIONS.filter((q) => q.layerId === layer.id);
            const done = layerQs.filter((q) => masteredIds.includes(q.id)).length;

            return (
              <article key={layer.id} className="layer-card" id={`layer-card-${layer.id}`}>
                <div className="layer-card-top">
                  <div>
                    <div className="layer-badge">
                      <span className="layer-dot" style={{ background: layer.accentColor }} />
                      {t(layer.badge, lang)}
                    </div>
                    <h3 className="layer-title">{t(layer.title, lang)}</h3>
                    <p className="layer-tagline">{t(layer.tagline, lang)}</p>
                  </div>

                  <div className="layer-weight-box">
                    <span className="weight-pill">
                      {t(UI_TEXT.common.interviewWeight, lang)}: {layer.interviewWeight}%
                    </span>
                    <button
                      id={`explore-layer-${layer.id}`}
                      type="button"
                      className="btn-primary"
                      onClick={() => onExploreLayer(layer.id)}
                    >
                      {t(UI_TEXT.common.viewQuestions, lang)} ({done}/{layerQs.length})
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="topics-grid">
                  {layer.coreTopics.map((topic) => (
                    <div key={topic.name.en} className="topic-panel">
                      <h4 className="topic-name">
                        <Compass size={14} style={{ verticalAlign: '-2px', marginRight: 6, color: layer.accentColor }} />
                        {t(topic.name, lang)}
                      </h4>
                      <p className="topic-summary">{t(topic.summary, lang)}</p>
                      <div className="chip-row">
                        {topic.subskills.map((skill) => (
                          <span key={skill} className="chip">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="signals-box">
                  <div className="signals-title">
                    <Target size={14} style={{ color: layer.accentColor }} />
                    {t(UI_TEXT.common.evaluationSignals, lang)}
                  </div>
                  <ul className="signals-list">
                    {layer.evaluationSignals[lang].map((signal) => (
                      <li key={signal}>
                        <CheckCircle2
                          size={13}
                          style={{ verticalAlign: '-2px', marginRight: 6, color: layer.accentColor }}
                        />
                        {signal}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import { ArrowUpRight, Bookmark, CheckSquare, Trash2 } from 'lucide-react';
import { ALL_QUESTIONS, KNOWLEDGE_LAYERS, LAYER_MAP, QUESTION_MAP, STUDY_PLAN } from '../data';
import { t, UI_TEXT } from '../i18n/translations';
import type { Lang, LayerId, UserProgress } from '../types';

interface StudyPlanViewProps {
  lang: Lang;
  progress: UserProgress;
  onTogglePlanTask: (taskId: string) => void;
  onOpenQuestion: (id: string) => void;
  onExploreLayer: (layerId: LayerId) => void;
  onResetAll: () => void;
}

export function StudyPlanView({
  lang,
  progress,
  onTogglePlanTask,
  onOpenQuestion,
  onExploreLayer,
  onResetAll
}: StudyPlanViewProps) {
  const bookmarkedQuestions = progress.bookmarkedIds
    .map((id) => QUESTION_MAP[id])
    .filter(Boolean);

  return (
    <div>
      <div className="section-head">
        <div>
          <h1 className="section-title">{t(UI_TEXT.plan.title, lang)}</h1>
          <p className="section-sub">{t(UI_TEXT.plan.subtitle, lang)}</p>
        </div>

        <button
          id="btn-reset-all-progress"
          type="button"
          className="btn-ghost"
          onClick={() => {
            if (window.confirm(t(UI_TEXT.plan.resetConfirm, lang))) {
              onResetAll();
            }
          }}
        >
          <Trash2 size={14} />
          {t(UI_TEXT.plan.resetProgress, lang)}
        </button>
      </div>

      <div className="plan-grid">
        <section className="panel-card">
          <h2 style={{ margin: '0 0 18px', fontSize: 17, fontWeight: 700 }}>
            {t(UI_TEXT.plan.layerProgress, lang)}
          </h2>
          {KNOWLEDGE_LAYERS.map((layer) => {
            const qs = ALL_QUESTIONS.filter((q) => q.layerId === layer.id);
            const done = qs.filter((q) => progress.masteredIds.includes(q.id)).length;
            const pct = qs.length > 0 ? Math.round((done / qs.length) * 100) : 0;

            return (
              <div key={layer.id} className="progress-row">
                <div className="progress-row-head">
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      fontWeight: 600,
                      color: 'var(--text-primary)'
                    }}
                    onClick={() => onExploreLayer(layer.id)}
                  >
                    0{layer.order} · {t(layer.shortTitle, lang)}
                  </button>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    {done}/{qs.length} ({pct}%)
                  </span>
                </div>
                <div className="arch-bar-track" style={{ height: 7 }}>
                  <div
                    className="arch-bar-fill"
                    style={{ width: `${pct}%`, background: layer.accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        <section className="panel-card">
          <h2 style={{ margin: '0 0 16px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Bookmark size={16} style={{ color: 'var(--accent)' }} />
            {t(UI_TEXT.plan.bookmarksTitle, lang)} ({bookmarkedQuestions.length})
          </h2>

          {bookmarkedQuestions.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              {t(UI_TEXT.plan.noBookmarks, lang)}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {bookmarkedQuestions.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className="btn-ghost"
                  style={{
                    justifyContent: 'space-between',
                    width: '100%',
                    textAlign: 'left',
                    padding: '10px 12px'
                  }}
                  onClick={() => onOpenQuestion(q.id)}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t(q.title, lang)}
                  </span>
                  <ArrowUpRight size={14} style={{ flexShrink: 0 }} />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <section>
        <div className="section-head">
          <h2 className="section-title">
            <CheckSquare size={18} style={{ verticalAlign: '-3px', marginRight: 7 }} />
            {t(UI_TEXT.plan.roadmapTitle, lang)}
          </h2>
        </div>

        <div className="weeks-grid">
          {STUDY_PLAN.map((week) => {
            const doneTasks = week.tasks.filter((task) =>
              progress.completedPlanTaskIds.includes(task.id)
            ).length;

            return (
              <article key={week.week} className="week-card">
                <div className="meta-badges" style={{ justifyContent: 'space-between' }}>
                  <span className="badge" style={{ fontFamily: 'var(--font-mono)' }}>
                    Week 0{week.week}
                  </span>
                  <span className="badge">
                    {doneTasks}/{week.tasks.length}
                  </span>
                </div>
                <h3 style={{ margin: '8px 0 4px', fontSize: 16.5, fontWeight: 700 }}>
                  {t(week.title, lang)}
                </h3>
                <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  {t(week.goal, lang)}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {week.tasks.map((task) => {
                    const checked = progress.completedPlanTaskIds.includes(task.id);
                    const accent = LAYER_MAP[task.layerId].accentColor;
                    return (
                      <label key={task.id} className="task-item">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onTogglePlanTask(task.id)}
                        />
                        <span
                          className={checked ? 'task-done' : undefined}
                          style={{ fontSize: 13.8, lineHeight: 1.5 }}
                        >
                          <span
                            className="layer-dot"
                            style={{ background: accent, marginRight: 6, verticalAlign: '1px' }}
                          />
                          {t(task.text, lang)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

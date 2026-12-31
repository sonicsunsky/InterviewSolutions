import { ArrowUpRight, Award, Briefcase, Calendar, CheckCircle2, Sparkles } from 'lucide-react';
import { INTERVIEW_EXPERIENCES, LAYER_MAP, QUESTION_MAP } from '../data';
import { t, UI_TEXT } from '../i18n/translations';
import type { Lang } from '../types';

interface ExperiencesViewProps {
  lang: Lang;
  onOpenQuestion: (id: string) => void;
}

export function ExperiencesView({ lang, onOpenQuestion }: ExperiencesViewProps) {
  return (
    <div>
      <div className="section-head">
        <div>
          <h1 className="section-title">{t(UI_TEXT.experiences.title, lang)}</h1>
          <p className="section-sub">{t(UI_TEXT.experiences.subtitle, lang)}</p>
        </div>
      </div>

      <div className="exp-grid">
        {INTERVIEW_EXPERIENCES.map((exp) => (
          <article key={exp.id} id={`experience-${exp.id}`} className="exp-card">
            <div className="exp-header">
              <div>
                <div className="meta-badges">
                  <span className="badge badge-mastered">
                    <Award size={12} />
                    {t(UI_TEXT.experiences.outcomeLabels[exp.outcome], lang)}
                  </span>
                  <span className="badge">
                    <Briefcase size={12} />
                    {exp.level}
                  </span>
                  <span className="badge">
                    <Calendar size={12} />
                    {exp.date}
                  </span>
                </div>
                <h2 className="exp-title">{t(exp.companyType, lang)}</h2>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {t(exp.role, lang)}
                </div>
              </div>

              <div className="chip-row">
                {exp.focusLayers.map((lid) => (
                  <span key={lid} className="badge">
                    <span className="layer-dot" style={{ background: LAYER_MAP[lid].accentColor }} />
                    {t(LAYER_MAP[lid].shortTitle, lang)}
                  </span>
                ))}
              </div>
            </div>

            <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)' }}>
              {t(exp.summary, lang)}
            </p>

            <h3 style={{ fontSize: 14.5, fontWeight: 700, margin: '0 0 10px' }}>
              {t(UI_TEXT.experiences.roundsTitle, lang)}
            </h3>
            <div className="rounds-list">
              {exp.rounds.map((round) => (
                <div key={round.name.en} className="round-box">
                  <div className="round-head">
                    <span>{t(round.name, lang)}</span>
                    <span style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 500 }}>
                      {t(round.format, lang)} · {round.duration}
                    </span>
                  </div>
                  <ul className="round-questions">
                    {round.questions[lang].map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                  <div className="round-insight">
                    <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                    {t(round.insight, lang)}
                  </div>
                </div>
              ))}
            </div>

            <div className="signals-box" style={{ marginBottom: 18 }}>
              <div className="signals-title">
                <CheckCircle2 size={14} style={{ color: 'var(--accent)' }} />
                {t(UI_TEXT.experiences.takeawaysTitle, lang)}
              </div>
              <ul className="signals-list">
                {exp.takeaways[lang].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                {t(UI_TEXT.experiences.linkedQuestions, lang)}
              </div>
              <div className="chip-row" style={{ gap: 8 }}>
                {exp.relatedQuestionIds.map((qid) => {
                  const q = QUESTION_MAP[qid];
                  if (!q) return null;
                  return (
                    <button
                      key={qid}
                      type="button"
                      className="btn-ghost"
                      onClick={() => {
                        onOpenQuestion(qid);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      {q.tags[0]} · {t(q.title, lang).slice(0, 26)}...
                      <ArrowUpRight size={13} />
                    </button>
                  );
                })}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

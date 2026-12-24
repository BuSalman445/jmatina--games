// src/components/question/QuestionScreen.jsx
// Adjust this import if gameReducer.js is not in src/store/
import { useEffect } from 'react';
import { QUESTION_SECONDS } from '../../store/gameReducer.js';
import { CATEGORIES } from '../../data/categories.seed.js';

const LIFELINES = [
  { key: 'double', label: 'جوابين' },
  { key: 'friend', label: 'اتصال بصديق' },
];

export default function QuestionScreen({ state, dispatch, categories = CATEGORIES }) {
  const { active, turn } = state;
  const team = state.teams[turn];
  const opponent = state.teams[turn === 'a' ? 'b' : 'a'];
  const category = categories.find((c) => c.id === active.categoryId);
  const question = category?.questions.find((q) => q.id === active.questionId);
  const isTimeUp = active.timeLeft <= 0;

  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(timer);
  }, [dispatch]);

  return (
    <main className="stage" dir="rtl">
      <header className="stage__header">
        <span className="badge">{category?.name ?? category?.title ?? active.categoryId}</span>
        <span className="badge badge--accent">{active.points} نقطة</span>
        {active.pit && <span className="badge badge--accent">الحفرة مفعّلة</span>}
      </header>

      <div
        className={`timer${active.timeLeft <= 10 ? ' timer--low' : ''}`}
        style={{ '--progress': active.timeLeft / QUESTION_SECONDS }}
        role="timer"
        aria-label="الوقت المتبقي"
      >
        <span>{active.timeLeft}</span>
      </div>
      {isTimeUp && <p className="section-title" role="alert">انتهى الوقت</p>}

      <section className="card stage__card">
        <p className="muted">
          السؤال لفريق <bdi style={{ color: team.color }}>{team.name}</bdi>
        </p>
        <h1 className="stage__question">{question?.text ?? question?.question}</h1>
      </section>

      <div className="stage__actions">
        {LIFELINES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className="btn"
            disabled={!team.lifelines[key]}
            onClick={() => dispatch({ type: 'USE_LIFELINE', lifeline: key })}
          >
            {active.lifelinesUsed.includes(key) ? `${label} ✓` : label}
          </button>
        ))}
      </div>

      <label className="card stage__draft">
        <span>
          إجابة سرية لفريق <bdi style={{ color: opponent.color }}>{opponent.name}</bdi>
        </span>
        <input
          type="password"
          className="team-card__input"
          autoComplete="off"
          value={active.draft}
          onChange={(e) => dispatch({ type: 'SET_DRAFT', text: e.target.value })}
        />
      </label>

      <button type="button" className="btn btn--primary" onClick={() => dispatch({ type: 'REVEAL' })}>
        اكشف الإجابة
      </button>
    </main>
  );
}
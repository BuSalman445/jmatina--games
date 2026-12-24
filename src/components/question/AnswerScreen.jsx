// src/components/question/AnswerScreen.jsx
// Adjust this import if gameReducer.js is not in src/store/
import { TEAM_IDS, getOpponentDraft } from '../../store/gameReducer.js';
import { CATEGORIES } from '../../data/categories.seed.js';

export default function AnswerScreen({ state, dispatch, categories = CATEGORIES }) {
  const { active, turn } = state;
  const opponent = state.teams[turn === 'a' ? 'b' : 'a'];
  const question = categories
    .find((c) => c.id === active.categoryId)
    ?.questions.find((q) => q.id === active.questionId);
  const draft = getOpponentDraft(state);

  const judge = (winner) =>
    dispatch({ type: 'JUDGE', questionId: active.questionId, winner });

  return (
    <main className="stage" dir="rtl">
      <section className="card stage__card">
        <p className="muted">{question?.text ?? question?.question}</p>
        <h1 className="stage__answer">{question?.answer}</h1>
      </section>

      <section className="card stage__draft">
        <p>
          إجابة فريق <bdi style={{ color: opponent.color }}>{opponent.name}</bdi>
        </p>
        <p className="section-title">
          <bdi>{draft?.trim() || 'لم تُكتب إجابة'}</bdi>
        </p>
      </section>

      <h2 className="section-title">من أجاب إجابة صحيحة؟</h2>
      <div className="stage__actions">
        {TEAM_IDS.map((teamId) => (
          <button
            key={teamId}
            type="button"
            className="btn btn--team"
            style={{ '--team-color': state.teams[teamId].color }}
            onClick={() => judge(teamId)}
          >
            <bdi>{state.teams[teamId].name}</bdi>
          </button>
        ))}
        <button type="button" className="btn" onClick={() => judge(null)}>
          لا أحد
        </button>
      </div>
    </main>
  );
}
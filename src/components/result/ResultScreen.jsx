// src/components/result/ResultScreen.jsx
// Adjust this import if gameReducer.js is not in src/store/
import { TEAM_IDS, getScore } from '../../store/gameReducer.js';

export default function ResultScreen({ state, dispatch }) {
  const scoreA = getScore(state, 'a');
  const scoreB = getScore(state, 'b');
  const winner = scoreA === scoreB ? null : state.teams[scoreA > scoreB ? 'a' : 'b'];

  return (
    <main className="stage" dir="rtl">
      <h1 className="stage__answer">
        {winner ? (
          <>
            الفائز: <bdi style={{ color: winner.color }}>{winner.name}</bdi>
          </>
        ) : (
          'تعادل!'
        )}
      </h1>

      <section className="scoreboard stage__card" aria-label="النتيجة النهائية">
        {TEAM_IDS.map((teamId) => (
          <article
            key={teamId}
            className="card score"
            style={{ '--team-color': state.teams[teamId].color }}
          >
            <h2 className="score__name">
              <bdi>{state.teams[teamId].name}</bdi>
            </h2>
            <p className="score__value">
              <bdi dir="ltr">{getScore(state, teamId)}</bdi>
            </p>
          </article>
        ))}
      </section>

      <button
        type="button"
        className="btn btn--primary"
        onClick={() => dispatch({ type: 'NEW_GAME' })}
      >
        لعبة جديدة
      </button>
    </main>
  );
}
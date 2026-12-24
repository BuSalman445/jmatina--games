// src/components/board/Board.jsx
// Adjust this import if gameReducer.js is not in src/store/
import {
  POINTS,
  TEAM_IDS,
  getScore,
  isCategoryComplete,
  isTilePlayed,
} from '../../store/gameReducer.js';
import { CATEGORIES } from '../../data/categories.seed.js';

const LIFELINES = [
  { key: 'double', label: 'جوابين' },
  { key: 'friend', label: 'اتصال بصديق' },
  { key: 'pit', label: 'الحفرة' },
];

export default function Board({ state, dispatch, categories = CATEGORIES }) {
  const currentTeam = state.teams[state.turn];
  const selected = state.selectedCategoryIds
    .map((id) => categories.find((c) => c.id === id))
    .filter(Boolean);

  return (
    <main className="board" dir="rtl">
      <section className="scoreboard" aria-label="النتيجة">
        {TEAM_IDS.map((teamId) => {
          const team = state.teams[teamId];
          const isActive = state.turn === teamId;

          return (
            <article
              key={teamId}
              className={`card score${isActive ? ' score--active' : ''}`}
              style={{ '--team-color': team.color }}
              aria-current={isActive ? 'true' : undefined}
            >
              <h2 className="score__name">
                <bdi>{team.name}</bdi>
              </h2>
              <p className="score__value">
                <bdi dir="ltr">{getScore(state, teamId)}</bdi>
              </p>
              <ul className="lifelines">
                {LIFELINES.map(({ key, label }) => (
                  <li
                    key={key}
                    className={`lifeline${team.lifelines[key] ? '' : ' lifeline--spent'}`}
                    aria-label={`${label}: ${team.lifelines[key] ? 'متاحة' : 'مستخدمة'}`}
                  >
                    {label}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </section>

      <div className="turn-bar">
        <p className="section-title" aria-live="polite">
          دور <bdi style={{ color: currentTeam.color }}>{currentTeam.name}</bdi>
        </p>
        <button
          type="button"
          className="btn btn--accent"
          aria-pressed={state.pitArmed}
          disabled={!currentTeam.lifelines.pit}
          onClick={() => dispatch({ type: 'TOGGLE_PIT' })}
        >
          {state.pitArmed ? 'الحفرة مفعّلة' : 'فعّل الحفرة'}
        </button>
      </div>

      <section className="board__grid" aria-label="لوحة الأسئلة">
        {selected.map((category) => {
          const name = category.name ?? category.title ?? category.id;

          return (
            <div key={category.id} className="board__column">
              <h3 className="board__heading">
                {name}
                {isCategoryComplete(state, category.id) && ' ✓'}
              </h3>
              {POINTS.map((points) => (
                <button
                  key={points}
                  type="button"
                  className="tile"
                  aria-label={`${name}، ${points} نقطة`}
                  disabled={isTilePlayed(state, category.id, points)}
                  onClick={() =>
                    dispatch({ type: 'OPEN_QUESTION', categoryId: category.id, points })
                  }
                >
                  {points}
                </button>
              ))}
            </div>
          );
        })}
      </section>
    </main>
  );
}
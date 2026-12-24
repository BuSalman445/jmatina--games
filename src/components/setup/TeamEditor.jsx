// src/components/setup/TeamEditor.jsx
// Adjust this import if gameReducer.js is not in src/store/
import { TEAM_IDS } from '../../store/gameReducer.js';

const COLORS = [
  { value: '#A879F5', label: 'بنفسجي' },
  { value: '#58E0D9', label: 'فيروزي' },
  { value: '#F5C66D', label: 'ذهبي' },
  { value: '#F57998', label: 'وردي' },
  { value: '#7FD67F', label: 'أخضر' },
];

const LABELS = { a: 'الفريق الأول', b: 'الفريق الثاني' };

export default function TeamEditor({ state, dispatch }) {
  return (
    <section className="team-editor" dir="rtl" aria-label="إعداد الفريقين">
      {TEAM_IDS.map((teamId) => {
        const team = state.teams[teamId];
        const otherColor = state.teams[teamId === 'a' ? 'b' : 'a'].color;
        const isEmpty = !team.name.trim();

        return (
          <article key={teamId} className="card team-card" style={{ '--team-color': team.color }}>
            <label htmlFor={`team-${teamId}`} className="section-title">
              {LABELS[teamId]}
            </label>
            <input
              id={`team-${teamId}`}
              className="team-card__input"
              type="text"
              value={team.name}
              maxLength={24}
              placeholder="اسم الفريق"
              aria-invalid={isEmpty}
              onChange={(e) => dispatch({ type: 'UPDATE_TEAM', teamId, name: e.target.value })}
            />
            {isEmpty && <p className="muted">اكتب اسم الفريق للمتابعة</p>}

            <fieldset className="swatches" aria-label={`لون ${LABELS[teamId]}`}>
              {COLORS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  className="swatch"
                  style={{ '--swatch': value }}
                  aria-label={label}
                  aria-pressed={team.color === value}
                  disabled={otherColor === value}
                  onClick={() => dispatch({ type: 'UPDATE_TEAM', teamId, color: value })}
                />
              ))}
            </fieldset>
          </article>
        );
      })}
    </section>
  );
}
// src/components/setup/CategoryPicker.jsx
// Adjust this import if gameReducer.js is not in src/store/
import {
  MAX_CATEGORIES,
  MIN_CATEGORIES,
  POINTS,
  TEAM_IDS,
} from '../../store/gameReducer.js';
import { CATEGORIES } from '../../data/categories.seed.js';

const hasFullSet = (category, used) =>
  POINTS.every((points) =>
    category.questions.some((q) => q.points === points && !used.includes(q.id)),
  );

export default function CategoryPicker({ state, dispatch, categories = CATEGORIES }) {
  const { selectedCategoryIds: selected, usedQuestionIds: used } = state;
  const isFull = selected.length >= MAX_CATEGORIES;

  const canStart =
    selected.length >= MIN_CATEGORIES &&
    selected.every((id) => {
      const category = categories.find((c) => c.id === id);
      return category && hasFullSet(category, used);
    }) &&
    TEAM_IDS.every((id) => state.teams[id].name.trim());

  return (
    <section className="card picker" dir="rtl">
      <header className="picker__header">
        <h2 className="section-title">اختر الفئات</h2>
        <p className="muted" aria-live="polite">
          المختار: {selected.length} من {MAX_CATEGORIES}
        </p>
      </header>

      <ul className="picker__grid">
        {categories.map((category) => {
          const isSelected = selected.includes(category.id);
          const playable = hasFullSet(category, used);

          return (
            <li key={category.id}>
              <button
                type="button"
                className="category-card"
                aria-pressed={isSelected}
                disabled={!isSelected && (isFull || !playable)}
                onClick={() => dispatch({ type: 'TOGGLE_CATEGORY', categoryId: category.id })}
              >
                <span>{category.name ?? category.title ?? category.id}</span>
                {!playable && <span className="muted">انتهت أسئلتها</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <footer className="picker__footer">
        <button
          type="button"
          className="btn"
          disabled={used.length === 0}
          onClick={() => dispatch({ type: 'CLEAR_USED_QUESTIONS' })}
        >
          إعادة تعيين الأسئلة المستخدمة
        </button>
        <button
          type="button"
          className="btn btn--primary"
          disabled={!canStart}
          onClick={() => dispatch({ type: 'START_GAME' })}
        >
          ابدأ اللعبة
        </button>
      </footer>
    </section>
  );
}
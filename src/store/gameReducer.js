import { CATEGORIES } from '../data/categories.seed.js';

export const POINTS = [200, 400, 600];
export const TEAM_IDS = ['a', 'b'];
export const QUESTION_SECONDS = 60;
export const MIN_CATEGORIES = 1;
export const MAX_CATEGORIES = 6;

export const tileKey = (categoryId, points) => `${categoryId}:${points}`;
const otherTeam = (id) => (id === 'a' ? 'b' : 'a');
const freshLifelines = () => ({ double: true, friend: true, pit: true });

export const createInitialState = () => ({
  phase: 'setup',
  teams: {
    a: { name: 'الفريق الأول', color: '#A879F5', lifelines: freshLifelines() },
    b: { name: 'الفريق الثاني', color: '#58E0D9', lifelines: freshLifelines() },
  },
  selectedCategoryIds: [],
  turn: 'a',
  pitArmed: false,
  active: null,
  results: {},
  usedQuestionIds: [],
});

const spendLifeline = (teams, teamId, type) => ({
  ...teams,
  [teamId]: {
    ...teams[teamId],
    lifelines: { ...teams[teamId].lifelines, [type]: false },
  },
});

export function createGameReducer(categories) {
  const findQuestion = (categoryId, points, used) =>
    categories
      .find((c) => c.id === categoryId)
      ?.questions.find((q) => q.points === points && !used.includes(q.id));

  const isPlayable = (categoryId, used) =>
    POINTS.every((p) => findQuestion(categoryId, p, used));

  return function gameReducer(state, action) {
    switch (action.type) {
      case 'UPDATE_TEAM': {
        const team = state.teams[action.teamId];
        if (!team) return state;
        return {
          ...state,
          teams: {
            ...state.teams,
            [action.teamId]: {
              ...team,
              name: action.name ?? team.name,
              color: action.color ?? team.color,
            },
          },
        };
      }

      case 'TOGGLE_CATEGORY': {
        if (state.phase !== 'setup') return state;
        const { categoryId } = action;
        const selected = state.selectedCategoryIds;
        if (selected.includes(categoryId)) {
          return { ...state, selectedCategoryIds: selected.filter((id) => id !== categoryId) };
        }
        if (selected.length >= MAX_CATEGORIES || !isPlayable(categoryId, state.usedQuestionIds)) {
          return state;
        }
        return { ...state, selectedCategoryIds: [...selected, categoryId] };
      }

      case 'START_GAME': {
        const ids = state.selectedCategoryIds;
        if (
          state.phase !== 'setup' ||
          ids.length < MIN_CATEGORIES ||
          !ids.every((id) => isPlayable(id, state.usedQuestionIds)) ||
          TEAM_IDS.some((id) => !state.teams[id].name.trim())
        ) {
          return state;
        }
        return { ...state, phase: 'board' };
      }

      case 'TOGGLE_PIT': {
        if (state.phase !== 'board' || !state.teams[state.turn].lifelines.pit) return state;
        return { ...state, pitArmed: !state.pitArmed };
      }

      case 'OPEN_QUESTION': {
        const { categoryId, points } = action;
        const key = tileKey(categoryId, points);
        if (
          state.phase !== 'board' ||
          !state.selectedCategoryIds.includes(categoryId) ||
          state.results[key]
        ) {
          return state;
        }
        const question = findQuestion(categoryId, points, state.usedQuestionIds);
        if (!question) return state;
        return {
          ...state,
          phase: 'question',
          teams: state.pitArmed ? spendLifeline(state.teams, state.turn, 'pit') : state.teams,
          pitArmed: false,
          usedQuestionIds: [...state.usedQuestionIds, question.id],
          active: {
            key,
            categoryId,
            points,
            questionId: question.id,
            timeLeft: QUESTION_SECONDS,
            draft: '',
            pit: state.pitArmed,
            lifelinesUsed: [],
          },
        };
      }

      case 'USE_LIFELINE': {
        const { lifeline } = action;
        if (
          state.phase !== 'question' ||
          !['double', 'friend'].includes(lifeline) ||
          !state.teams[state.turn].lifelines[lifeline]
        ) {
          return state;
        }
        return {
          ...state,
          teams: spendLifeline(state.teams, state.turn, lifeline),
          active: { ...state.active, lifelinesUsed: [...state.active.lifelinesUsed, lifeline] },
        };
      }

      case 'SET_DRAFT':
        if (state.phase !== 'question') return state;
        return { ...state, active: { ...state.active, draft: action.text } };

      case 'TICK':
        if (state.phase !== 'question' || state.active.timeLeft <= 0) return state;
        return { ...state, active: { ...state.active, timeLeft: state.active.timeLeft - 1 } };

      case 'REVEAL':
        if (state.phase !== 'question') return state;
        return { ...state, phase: 'revealed' };

      case 'JUDGE': {
        const { questionId, winner } = action;
        const { active, turn } = state;
        if (
          state.phase !== 'revealed' ||
          active.questionId !== questionId ||
          state.results[active.key] ||
          ![...TEAM_IDS, null].includes(winner)
        ) {
          return state;
        }
        const delta = { a: 0, b: 0 };
        if (winner) delta[winner] = active.points;
        if (active.pit && winner === turn) delta[otherTeam(turn)] = -active.points;

        const results = { ...state.results, [active.key]: { questionId, winner, delta } };
        const done =
          Object.keys(results).length === state.selectedCategoryIds.length * POINTS.length;

        return {
          ...state,
          phase: done ? 'finished' : 'board',
          turn: otherTeam(turn),
          active: null,
          results,
        };
      }

      case 'NEW_GAME': {
        const fresh = createInitialState();
        return {
          ...fresh,
          teams: {
            a: { ...state.teams.a, lifelines: freshLifelines() },
            b: { ...state.teams.b, lifelines: freshLifelines() },
          },
          usedQuestionIds: state.usedQuestionIds,
        };
      }

      case 'CLEAR_USED_QUESTIONS':
        if (state.phase !== 'setup') return state;
        return { ...state, usedQuestionIds: [] };

      default:
        return state;
    }
  };
}

export const gameReducer = createGameReducer(CATEGORIES);

export const getScore = (state, teamId) =>
  Object.values(state.results).reduce((sum, r) => sum + r.delta[teamId], 0);

export const isTilePlayed = (state, categoryId, points) =>
  Boolean(state.results[tileKey(categoryId, points)]);

export const isCategoryComplete = (state, categoryId) =>
  POINTS.every((p) => isTilePlayed(state, categoryId, p));

export const getOpponentDraft = (state) =>
  state.phase === 'revealed' ? state.active.draft : null;
// src/store/storage.js
import { TEAM_IDS, createInitialState } from './gameReducer.js';

const KEY = 'jmatina:v1';

export function loadInitialState() {
  const state = createInitialState();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved) return state;

    TEAM_IDS.forEach((id) => {
      const { name, color } = saved.teams?.[id] ?? {};
      if (typeof name === 'string') state.teams[id].name = name;
      if (typeof color === 'string') state.teams[id].color = color;
    });
    if (Array.isArray(saved.usedQuestionIds)) {
      state.usedQuestionIds = saved.usedQuestionIds;
    }
  } catch {
    // Storage blocked or corrupted: start fresh
  }
  return state;
}

export function savePreferences({ teams, usedQuestionIds }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ teams, usedQuestionIds }));
  } catch {
    // Storage blocked or full: the game still works
  }
}
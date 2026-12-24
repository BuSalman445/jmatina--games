// src/App.jsx
import { useEffect, useReducer } from 'react';
import { gameReducer } from './store/gameReducer.js';
import { loadInitialState, savePreferences } from './store/storage.js';
import TeamEditor from './components/setup/TeamEditor.jsx';
import CategoryPicker from './components/setup/CategoryPicker.jsx';
import Board from './components/board/Board.jsx';
import QuestionScreen from './components/question/QuestionScreen.jsx';
import AnswerScreen from './components/question/AnswerScreen.jsx';
import ResultScreen from './components/result/ResultScreen.jsx';

const SCREENS = {
  board: Board,
  question: QuestionScreen,
  revealed: AnswerScreen,
  finished: ResultScreen,
};

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadInitialState);

  useEffect(() => {
    savePreferences(state);
  }, [state.teams, state.usedQuestionIds]);

  if (state.phase === 'setup') {
    return (
      <main className="setup">
        <h1 className="logo">Jmatina</h1>
        <TeamEditor state={state} dispatch={dispatch} />
        <CategoryPicker state={state} dispatch={dispatch} />
      </main>
    );
  }

  const Screen = SCREENS[state.phase];
  return <Screen state={state} dispatch={dispatch} />;
}
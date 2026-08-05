import { createGame } from './game.js';

const score = document.querySelector('#score');
const timer = document.querySelector('#timer');
const status = document.querySelector('#status');
const clickButton = document.querySelector('#button-clicker');
const resetButton = document.querySelector('#button-reset');

let intervalId;

const render = (state) => {
  score.value = String(state.score);
  timer.value = (state.remainingMs / 1000).toFixed(1);
  clickButton.disabled = state.finished;
  status.textContent = state.finished
    ? `Terminé ! Votre score est de ${state.score}.`
    : state.started
      ? 'Continuez !'
      : 'Cliquez pour démarrer la partie.';

  if (state.finished && intervalId) {
    clearInterval(intervalId);
    intervalId = undefined;
  }
};

const game = createGame({ onChange: render });
render(game.getState());

clickButton.addEventListener('click', () => {
  const wasStarted = game.getState().started;
  game.click();
  if (!wasStarted) intervalId = setInterval(() => game.tick(), 100);
});

resetButton.addEventListener('click', () => {
  if (intervalId) clearInterval(intervalId);
  intervalId = undefined;
  game.reset();
});

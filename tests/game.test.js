import { describe, expect, it, vi } from 'vitest';
import { createGame } from '../src/game.js';

describe('ClickFast game', () => {
  it('increments the score for every click during the game', () => {
    let currentTime = 0;
    const game = createGame({ now: () => currentTime });

    game.click();
    currentTime += 300;
    game.click();

    expect(game.getState()).toMatchObject({ score: 2, started: true, finished: false });
  });

  it('ends exactly when the configured duration has elapsed', () => {
    let currentTime = 10_000;
    const game = createGame({ durationMs: 5_000, now: () => currentTime });

    game.click();
    currentTime += 5_000;
    const state = game.tick();

    expect(state).toMatchObject({ score: 1, remainingMs: 0, finished: true });
  });

  it('ignores clicks after the timer expires', () => {
    let currentTime = 0;
    const game = createGame({ durationMs: 100, now: () => currentTime });

    game.click();
    currentTime = 101;
    game.click();

    expect(game.getState().score).toBe(1);
  });

  it('resets the complete game state', () => {
    const onChange = vi.fn();
    const game = createGame({ onChange });

    game.click();
    const state = game.reset();

    expect(state).toEqual({ score: 0, remainingMs: 5_000, started: false, finished: false });
    expect(onChange).toHaveBeenLastCalledWith(state);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mount = async () => {
  document.body.innerHTML = `
    <output id="score">0</output>
    <output id="timer">5.0</output>
    <p id="status"></p>
    <button id="button-clicker" type="button">Cliquez !</button>
    <button id="button-reset" type="button">Nouvelle partie</button>
  `;
  await import('../src/main.js');
};

describe('ClickFast interface', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('starts, updates the score, and locks the game when time expires', async () => {
    await mount();
    const clickButton = document.querySelector('#button-clicker');

    clickButton.click();
    clickButton.click();
    expect(document.querySelector('#score').value).toBe('2');
    expect(document.querySelector('#status').textContent).toBe('Continuez !');

    vi.advanceTimersByTime(5_000);

    expect(document.querySelector('#timer').value).toBe('0.0');
    expect(clickButton.disabled).toBe(true);
    expect(document.querySelector('#status').textContent).toContain('Votre score est de 2');
  });

  it('resets an active game and allows a fresh start', async () => {
    await mount();
    const clickButton = document.querySelector('#button-clicker');

    clickButton.click();
    document.querySelector('#button-reset').click();

    expect(document.querySelector('#score').value).toBe('0');
    expect(document.querySelector('#timer').value).toBe('5.0');
    expect(clickButton.disabled).toBe(false);
    expect(document.querySelector('#status').textContent).toBe('Cliquez pour démarrer la partie.');
  });
});

export const GAME_DURATION_MS = 5_000;

export function createGame({ durationMs = GAME_DURATION_MS, onChange = () => {}, now = Date.now } = {}) {
  let score = 0;
  let startedAt = null;
  let finished = false;

  const snapshot = () => {
    const elapsed = startedAt === null ? 0 : Math.max(0, now() - startedAt);
    const remainingMs = Math.max(0, durationMs - elapsed);
    return { score, remainingMs, started: startedAt !== null, finished };
  };

  const emit = () => {
    const state = snapshot();
    onChange(state);
    return state;
  };

  return {
    click() {
      if (finished) return snapshot();
      if (startedAt === null) startedAt = now();
      if (now() - startedAt >= durationMs) {
        finished = true;
        return emit();
      }
      score += 1;
      return emit();
    },
    tick() {
      if (startedAt !== null && now() - startedAt >= durationMs) finished = true;
      return emit();
    },
    reset() {
      score = 0;
      startedAt = null;
      finished = false;
      return emit();
    },
    getState: snapshot,
  };
}

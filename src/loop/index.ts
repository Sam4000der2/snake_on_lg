export interface Frame {
  readonly elapsedMs: number;
  readonly interrupted: boolean;
}
export function createFrameClock(maxGapMs = 250) {
  let previous: number | undefined;
  return {
    reset(): void { previous = undefined; },
    frame(timestamp: number): Frame {
      if (!Number.isFinite(timestamp)) {
        previous = undefined;
        return { elapsedMs: 0, interrupted: true };
      }
      const elapsedMs = previous === undefined ? 0 : timestamp - previous;
      previous = timestamp;
      if (elapsedMs < 0 || elapsedMs > maxGapMs) {
        return { elapsedMs: 0, interrupted: true };
      }
      return { elapsedMs, interrupted: false };
    },
  };
}

/**
 * Frame-time governor for a full-screen shader. Feed it every frame's duration;
 * when the median over a window says the GPU cannot keep up, it steps the
 * render resolution down. The median, because frame times come in multiples of
 * the display's refresh and a few long frames should not decide. A step that
 * buys no speed is taken back and the governor stops: then the display or a
 * power-saving mode sets the pace, not the shader, and the pixels are worth
 * more than the attempt.
 */
const WINDOW = 60; // frames per verdict
const SLOW_MS = 24; // slower than about 42 frames a second
const GAINED = 0.85; // a step down has to cut the frame time by 15% to be kept
const STALL_MS = 100; // a gap this long is a tab switch or a stall, not the shader

export function createGovernor(steps: readonly number[] = [1, 0.75, 0.5]) {
  let level = 0;
  let frames: number[] = [];
  let before = 0; // median frame time ahead of the last step down, 0 when none is on trial
  let held = false;

  return {
    /** Returns the new resolution scale when it changes, otherwise null. */
    sample(ms: number): number | null {
      if (held || ms > STALL_MS) return null;
      if (frames.push(ms) < WINDOW) return null;
      const mid = frames.sort((a, b) => a - b)[WINDOW >> 1];
      frames = [];
      if (before && mid > before * GAINED) {
        held = true;
        return steps[--level];
      }
      before = 0;
      if (mid > SLOW_MS && level < steps.length - 1) {
        before = mid;
        return steps[++level];
      }
      return null;
    },
  };
}

/**
 * Core data shapes for pipes-js.
 * Port of pipes/types.py
 */

// Direction enum — order matters, it's used arithmetically elsewhere
// (old_direction % 2 => RIGHT/LEFT movement, corner-char indexing, etc.)
export const Direction = Object.freeze({
  UP: 0,
  RIGHT: 1,
  DOWN: 2,
  LEFT: 3,
});

// Available pipe styles - matches Python's PipeStyle(IntEnum).
// Indices correspond 1:1 with the PIPE_SETS array in renderer.js.
export const PipeStyle = Object.freeze({
  HEAVY: 0,
  CURVED: 1,
  LIGHT: 2,
  DOUBLE: 3,
  KNOBBY: 4,
  ANGLES: 5,
  DOTS: 6,
  DOTS_O: 7,
  SLASHES: 8,
  MIXED: 9,
});

/**
 * A single pipe's mutable state.
 * Equivalent to the Python `Pipe` dataclass.
 */
export class Pipe {
  constructor({ x, y, direction, pipeType, color, attr }) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.pipeType = pipeType;
    this.color = color;
    this.attr = attr; // pre-baked terminal attribute (ANSI string) for this pipe
  }
}

/**
 * User-configurable settings.
 * Equivalent to the Python `PipeConfig` dataclass.
 */
export class PipeConfig {
  constructor({
    pipes = 1,
    fps = 75,
    steady = 13,
    limit = 2000,
    randomStart = false,
    bold = true,
    color = true,
    keepStyle = false,
    colors = [1, 2, 3, 4, 5, 6, 7, 0],
    pipeTypes = [0],
  } = {}) {
    this.pipes = pipes;
    this.fps = fps;
    this.steady = steady;
    this.limit = limit;
    this.randomStart = randomStart;
    this.bold = bold;
    this.color = color;
    this.keepStyle = keepStyle;
    this.colors = colors;
    this.pipeTypes = pipeTypes;
  }
}

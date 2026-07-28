/**
 * Terminal rendering logic for pipes-js.
 * Port of pipes/renderer.py
 *
 * curses handles cursor positioning, color pairs, and screen buffering
 * for us in Python. In Node we do the equivalent with raw ANSI escape
 * codes written straight to process.stdout.
 */

// Identical to the Python PIPE_SETS - one 16-char string per style,
// indexed by [old_direction * 4 + new_direction].
const PIPE_SETS = [
  '┃┏ ┓┛━┓  ┗┃┛┗ ┏━',
  '│╭ ╮╯─╮  ╰│╯╰ ╭─',
  '│┌ ┐┘─┐  └│┘└ ┌─',
  '║╔ ╗╝═╗  ╚║╝╚ ╔═',
  '|+ ++-+  +|++ +-',
  '|/ \\ /-\\  \\|/\\ /-',
  '.o ....  .... .o',
  '.o oo.o  o.oo o.',
  '-\\ /\\|/  /-\\/ \\|',
  '╿┍ ┑┚╼┒  ┕╽┙┖ ┎╾',
];

// curses color indices: 0=black 1=red 2=green 3=yellow 4=blue
// 5=magenta 6=cyan 7=white -> standard ANSI foreground codes 30-37
const ANSI_FG_BASE = 30;

const ESC = '\x1b';
const HIDE_CURSOR = `${ESC}[?25l`;
const SHOW_CURSOR = `${ESC}[?25h`;
const CLEAR_SCREEN = `${ESC}[2J${ESC}[H`;
const RESET = `${ESC}[0m`;

export class Renderer {
  /**
   * @param {import('./types.js').PipeConfig} config
   */
  constructor(config) {
    this.config = config;
    this.colorPairs = {}; // color int -> ANSI prefix string
    this.sets = this._prepareSets();
    this._outBuffer = [];

    process.stdout.write(HIDE_CURSOR);
    process.stdout.write(CLEAR_SCREEN);

    this._initColors();
  }

  /**
   * Flatten each 16-char (padded/truncated) style string into one
   * long array of individual characters, same as Python's
   * `(pipe_set + " " * 16)[:16]` then extend().
   */
  _prepareSets() {
    const sets = [];
    for (const pipeSet of PIPE_SETS) {
      const padded = (pipeSet + ' '.repeat(16)).slice(0, 16);
      sets.push(...padded);
    }
    return sets;
  }

  /**
   * Build an ANSI color prefix per configured color, honoring the
   * color/bold toggles - equivalent to curses.init_pair + A_BOLD.
   */
  _initColors() {
    this.colorPairs = {};
    if (!this.config.color) {
      for (const color of this.config.colors) this.colorPairs[color] = '';
      return;
    }
    for (const color of this.config.colors) {
      const code = ANSI_FG_BASE + (color % 8);
      const bold = this.config.bold ? '1;' : '';
      this.colorPairs[color] = `${ESC}[${bold}${code}m`;
    }
  }

  getColorAttr(color) {
    return this.colorPairs[color];
  }

  /**
   * Draw a single pipe segment at its current position.
   * Equivalent to Renderer.draw_pipe in Python.
   */
  drawPipe(pipe, oldDirection, newDirection) {
    const base = pipe.pipeType * 16;
    const index = base + oldDirection * 4 + newDirection;
    const char = index < this.sets.length ? this.sets[index] : '?';

    // ANSI cursor position is 1-indexed: row = y+1, col = x+1
    const move = `${ESC}[${pipe.y + 1};${pipe.x + 1}H`;
    this._outBuffer.push(`${move}${pipe.attr}${char}${RESET}`);
  }

  clear() {
    process.stdout.write(CLEAR_SCREEN);
  }

  /** Flush all buffered draw calls in one write (avoids flicker). */
  refresh() {
    if (this._outBuffer.length) {
      process.stdout.write(this._outBuffer.join(''));
      this._outBuffer = [];
    }
  }

  reinitColors() {
    this._initColors();
  }

  /** Restore terminal state on exit - no Python equivalent needed
   * since curses.wrapper() handles cleanup automatically. */
  cleanup() {
    process.stdout.write(RESET);
    process.stdout.write(SHOW_CURSOR);
  }
}

/**
 * Core pipe state management.
 * Port of pipes/pipes.py (the PipesScreen class)
 *
 * Note: curses gave us screen.getch()/getmaxyx()/refresh() for free.
 * Here those responsibilities are split out: terminal size is passed
 * in and re-checked each tick, key handling is driven by Node's
 * readline keypress events (wired up in index.js), and timing is
 * driven by setTimeout instead of time.sleep().
 */

import { Direction, Pipe } from './types.js';
import { Renderer } from './renderer.js';

function randInt(maxExclusive) {
  return Math.floor(Math.random() * maxExclusive);
}

function choice(arr) {
  return arr[randInt(arr.length)];
}

export class PipesScreen {
  /**
   * @param {import('./types.js').PipeConfig} config
   * @param {{rows: number, cols: number}} size Initial terminal size
   */
  constructor(config, size) {
    this.config = config;
    this.renderer = new Renderer(config);
    this.pipes = [];

    this.height = size.rows;
    this.width = size.cols;
    this.count = 0;
    this.delay = 1000 / this.config.fps; // ms, vs Python's 1.0/fps seconds

    this._initPipes();
  }

  _initPipes() {
    for (let i = 0; i < this.config.pipes; i++) {
      const direction = this.config.randomStart
        ? randInt(4)
        : Direction.UP;
      const x = this.config.randomStart ? randInt(this.width) : Math.floor(this.width / 2);
      const y = this.config.randomStart ? randInt(this.height) : Math.floor(this.height / 2);

      const pipeType = choice(this.config.pipeTypes);
      const color = choice(this.config.colors);

      this.pipes.push(
        new Pipe({
          x,
          y,
          direction,
          pipeType,
          color,
          attr: this.renderer.getColorAttr(color),
        })
      );
    }
  }

  /**
   * Advance one frame: handle any pending key, resize check, move
   * pipes, render, and handle the reset-on-limit behavior.
   *
   * @param {number|null} key Character code of a pending keypress, or null
   * @param {{rows: number, cols: number}} size Current terminal size
   * @returns {boolean} false if the user wants to quit
   */
  update(key, size) {
    if (key != null && !this._handleKey(key)) {
      return false;
    }

    if (size.rows !== this.height || size.cols !== this.width) {
      this.height = size.rows;
      this.width = size.cols;
      this.renderer.clear();
    }

    this._updatePipes();
    this.renderer.refresh();

    this.count += this.pipes.length;
    if (this.config.limit > 0 && this.count >= this.config.limit) {
      this.renderer.clear();
      this.count = 0;
    }

    return true;
  }

  _updatePipes() {
    for (const pipe of this.pipes) {
      let x = pipe.x;
      let y = pipe.y;
      const oldDirection = pipe.direction;

      // Update position based on direction (identical arithmetic to Python)
      if (oldDirection % 2) {
        // RIGHT or LEFT
        x += -oldDirection + 2;
      } else {
        // UP or DOWN
        y += oldDirection - 1;
      }

      // Handle wrapping
      if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
        if (!this.config.keepStyle) {
          pipe.pipeType = choice(this.config.pipeTypes);
          pipe.color = choice(this.config.colors);
          pipe.attr = this.renderer.getColorAttr(pipe.color);
        }
        x = ((x % this.width) + this.width) % this.width; // JS %, unlike Python, can be negative
        y = ((y % this.height) + this.height) % this.height;
      }

      // Calculate new direction
      let newDirection = oldDirection;
      if (randInt(this.config.steady) <= 1) {
        const turn = 2 * randInt(2) - 1; // -1 or 1
        newDirection = (oldDirection + turn + 4) % 4;
      }

      // Draw pipe segment
      this.renderer.drawPipe(pipe, oldDirection, newDirection);

      // Update pipe state
      pipe.x = x;
      pipe.y = y;
      pipe.direction = newDirection;
    }
  }

  _updatePipeColors() {
    for (const pipe of this.pipes) {
      pipe.attr = this.renderer.getColorAttr(pipe.color);
    }
  }

  /**
   * Handle a keyboard input.
   * @param {number} key Character code (like Python's ord(key))
   * @returns {boolean} false if the user wants to quit
   */
  _handleKey(key) {
    const keyChar = key >= 0 && key <= 255 ? String.fromCharCode(key).toUpperCase() : '';

    if (keyChar === 'P' && this.config.steady < 15) {
      this.config.steady += 1;
    } else if (keyChar === 'O' && this.config.steady > 3) {
      this.config.steady -= 1;
    } else if (keyChar === 'F' && this.config.fps < 100) {
      this.config.fps += 1;
      this.delay = 1000 / this.config.fps;
    } else if (keyChar === 'D' && this.config.fps > 20) {
      this.config.fps -= 1;
      this.delay = 1000 / this.config.fps;
    } else if (keyChar === 'B') {
      this.config.bold = !this.config.bold;
      this.renderer.reinitColors();
      this._updatePipeColors();
    } else if (keyChar === 'C') {
      this.config.color = !this.config.color;
      this.renderer.reinitColors();
      this._updatePipeColors();
    } else if (keyChar === 'K') {
      this.config.keepStyle = !this.config.keepStyle;
    } else if (keyChar === '?' || key === 27) {
      // ESC
      return false;
    }
    return true;
  }
}

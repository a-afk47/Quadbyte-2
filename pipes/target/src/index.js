/**
 * Wires PipesScreen + Renderer to a real terminal: raw-mode keypress
 * events feed into update(), and setTimeout drives frame timing.
 *
 * This replaces curses.wrapper(lambda screen: run_pipes(screen, config))
 * from main.py, since Node has no built-in equivalent of curses'
 * screen setup/teardown.
 */

import readline from 'node:readline';
import { PipesScreen } from './pipes.js';

export function runPipes(config) {
  return new Promise((resolve) => {
    const size = () => ({
      rows: process.stdout.rows || 24,
      cols: process.stdout.columns || 80,
    });

    const screen = new PipesScreen(config, size());

    let pendingKey = null;
    let running = true;

    // --- raw-mode keyboard input, equivalent of screen.nodelay(True) +
    // screen.getch() returning -1 when nothing is pressed ---
    readline.emitKeypressEvents(process.stdin);
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    process.stdin.resume();

    const onKeypress = (str, key) => {
      if (key?.name === 'escape') {
        pendingKey = 27;
        return;
      }
      if (str && str.length === 1) {
        pendingKey = str.charCodeAt(0);
      }
    };
    process.stdin.on('keypress', onKeypress);

    // Ctrl+C should also exit cleanly
    const onSigint = () => {
      pendingKey = 27;
    };
    process.stdin.on('SIGINT', onSigint);

    function cleanup() {
      running = false;
      process.stdin.off('keypress', onKeypress);
      process.stdin.off('SIGINT', onSigint);
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      process.stdin.pause();
      screen.renderer.cleanup();
      resolve();
    }

    function tick() {
      if (!running) return;

      const key = pendingKey;
      pendingKey = null;

      const alive = screen.update(key, size());
      if (!alive) {
        cleanup();
        return;
      }

      setTimeout(tick, screen.delay);
    }

    tick();
  });
}

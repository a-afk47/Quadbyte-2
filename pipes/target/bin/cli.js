#!/usr/bin/env node
/**
 * Command-line interface for pipes-js.
 * Port of main.py
 */

import { Command } from 'commander';
import { loadConfig, saveConfig } from '../src/config.js';
import { runPipes } from '../src/index.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));

const program = new Command();

program
  .name('pipes-js')
  .description('Basically pipes.sh but rewritten in Node.js')
  .option('-p, --pipes <n>', 'number of pipes', parseInt)
  .option('-f, --fps <n>', 'frames per second (20-100)', parseInt)
  .option('-s, --steady <n>', 'steadiness (5-15)', parseInt)
  .option('-r, --limit <n>', 'character limit before reset', parseInt)
  .option('-R, --random', 'random start')
  .option('-B, --no-bold', 'disable bold')
  .option('-C, --no-color', 'disable color')
  .option('-P, --pipe-style <n>', 'change pipe style (0-9)', parseInt)
  .option('-K, --keep-style', 'keep style on wrap')
  .option('-S, --save-config', 'save current settings as default')
  .version(`pipes-js v${pkg.version}`, '-v, --version');

program.parse();
const args = program.opts();

async function main() {
  const config = loadConfig();

  // Apply CLI overrides with the same clamping as main.py
  if (args.pipes !== undefined) config.pipes = Math.max(1, args.pipes);
  if (args.fps !== undefined) config.fps = Math.max(20, Math.min(100, args.fps));
  if (args.steady !== undefined) config.steady = Math.max(5, Math.min(15, args.steady));
  if (args.limit !== undefined) config.limit = Math.max(0, args.limit);
  if (args.random) config.randomStart = true;
  // commander turns --no-bold into args.bold === false
  if (args.bold === false) config.bold = false;
  if (args.color === false) config.color = false;
  if (args.keepStyle) config.keepStyle = true;
  if (args.pipeStyle !== undefined) {
    if (args.pipeStyle < 0 || args.pipeStyle > 9) {
      console.error('error: --pipe-style must be between 0 and 9');
      process.exit(1);
    }
    config.pipeTypes = [args.pipeStyle];
  }

  if (args.saveConfig) {
    saveConfig(config);
  }

  try {
    await runPipes(config);
  } catch (err) {
    // Make sure the terminal isn't left in a broken state on crash
    process.stdout.write('\x1b[0m\x1b[?25h');
    console.error(err);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  process.stdout.write('\x1b[0m\x1b[?25h');
  process.exit(0);
});

main();

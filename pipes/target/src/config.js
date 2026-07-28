/**
 * Configuration management for pipes-js.
 * Port of pipes/config.py
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PipeConfig } from './types.js';

export function getConfigDir() {
  if (process.platform === 'win32') {
    const localAppData =
      process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    return path.join(localAppData, 'pipes-js');
  }
  return path.join(os.homedir(), '.config', 'pipes-js');
}

export const CONFIG_DIR = getConfigDir();
export const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

export const DEFAULT_CONFIG = new PipeConfig({
  pipes: 1,
  fps: 75,
  steady: 13,
  limit: 2000,
  randomStart: false,
  bold: true,
  color: true,
  keepStyle: false,
  colors: [1, 2, 3, 4, 5, 6, 7, 0],
  pipeTypes: [0],
});

/**
 * Load configuration from file, falling back to defaults for
 * missing keys or a missing/corrupt file — same tolerance as the
 * Python version's `data.get(key, default)` pattern.
 */
export function loadConfig() {
  if (!fs.existsSync(CONFIG_FILE)) {
    return DEFAULT_CONFIG;
  }

  try {
    const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
    const data = JSON.parse(raw);
    return new PipeConfig({
      pipes: data.pipes ?? DEFAULT_CONFIG.pipes,
      fps: data.fps ?? DEFAULT_CONFIG.fps,
      steady: data.steady ?? DEFAULT_CONFIG.steady,
      limit: data.limit ?? DEFAULT_CONFIG.limit,
      randomStart: data.random_start ?? DEFAULT_CONFIG.randomStart,
      bold: data.bold ?? DEFAULT_CONFIG.bold,
      color: data.color ?? DEFAULT_CONFIG.color,
      keepStyle: data.keep_style ?? DEFAULT_CONFIG.keepStyle,
      colors: data.colors ?? DEFAULT_CONFIG.colors,
      pipeTypes: data.pipe_types ?? DEFAULT_CONFIG.pipeTypes,
    });
  } catch {
    // JSON parse error or read error -> fall back, same as Python's
    // `except (json.JSONDecodeError, OSError)`
    return DEFAULT_CONFIG;
  }
}

/**
 * Save configuration to file. Silently ignores write failures,
 * mirroring the Python version's `except OSError: pass`.
 */
export function saveConfig(config) {
  try {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
    const data = {
      pipes: config.pipes,
      fps: config.fps,
      steady: config.steady,
      limit: config.limit,
      random_start: config.randomStart,
      bold: config.bold,
      color: config.color,
      keep_style: config.keepStyle,
      colors: config.colors,
      pipe_types: config.pipeTypes,
    };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(data, null, 2));
  } catch {
    // ignore, same as Python
  }
}

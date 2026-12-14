// localStorage for the one saved valley. Every access is wrapped in try/catch (CLAUDE.md): private mode, a full disk or a
// sandboxed frame just means the valley is not kept, never a broken game.
import * as C from '../config.js';

export function loadText() {
  try { return window.localStorage.getItem(C.SAVE_KEY); } catch (_) { return null; }
}
export function saveText(text) {
  try { window.localStorage.setItem(C.SAVE_KEY, text); return true; } catch (_) { return false; }
}

// Small flags kept beside the save (first-minute hints): the same try/catch rule.
export function loadFlag(key) {
  try { return window.localStorage.getItem(key); } catch (_) { return null; }
}
export function saveFlag(key, value) {
  try { window.localStorage.setItem(key, value); return true; } catch (_) { return false; }
}
export function dropFlag(key) {
  try { window.localStorage.removeItem(key); return true; } catch (_) { return false; }
}

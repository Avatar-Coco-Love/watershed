// localStorage for the one saved valley. Every access is wrapped in try/catch (CLAUDE.md): private mode, a full disk or a
// sandboxed frame just means the valley is not kept, never a broken game.
import * as C from '../config.js';

export function loadText() {
  try { return window.localStorage.getItem(C.SAVE_KEY); } catch (_) { return null; }
}
export function saveText(text) {
  try { window.localStorage.setItem(C.SAVE_KEY, text); return true; } catch (_) { return false; }
}

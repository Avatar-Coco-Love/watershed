// The menu's sound buttons and the N key (systems/sound.md; moved from main.js in Build 136, nothing changed in play): Sound on
// or off, Quieter and Louder, and the line that says how loud. audio/sound.js remembers both.
import * as C from '../config.js';

export function wireSound(sound) {
  const soundBtn = document.getElementById('menu-sound');
  const syncSound = () => { soundBtn.textContent = sound.muted ? 'Sound: off' : 'Sound: on'; soundBtn.setAttribute('aria-pressed', String(!sound.muted)); };
  soundBtn.addEventListener('click', () => { sound.toggle(); syncSound(); });
  const volumeLine = document.getElementById('menu-volume');
  const syncVolume = () => { volumeLine.textContent = `Volume ${sound.volume} of ${C.SOUND_VOLUMES.length}`; };
  document.getElementById('menu-quieter').addEventListener('click', () => { sound.setVolume(sound.volume - 1); syncVolume(); });
  document.getElementById('menu-louder').addEventListener('click', () => { sound.setVolume(sound.volume + 1); syncVolume(); });
  syncVolume();
  window.addEventListener('keydown', e => { if ((e.key === 'n' || e.key === 'N') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { sound.toggle(); syncSound(); e.preventDefault(); } });
  syncSound();
}

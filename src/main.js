// Boots the game: makes a valley, draws it, keeps it fitted to the screen.
import { VERSION } from './config.js';
import { makeTerrain } from './sim/terrain.js';
import { renderMapImage } from './render/map.js';

// § setup
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');
const terrain = makeTerrain(seed);
const sheet = document.createElement('canvas');
sheet.width = sheet.height = terrain.size;
sheet.getContext('2d').putImageData(renderMapImage(terrain), 0, 0);
document.getElementById('version').textContent = VERSION;
document.getElementById('seed').textContent = 'No. ' + seed;

// § draw: fit the whole valley on screen, centred, on survey-paper margins
function draw() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#e9e2cf'; ctx.fillRect(0, 0, w, h);
  const side = Math.min(w, h) - 24, x = (w - side) / 2, y = (h - side) / 2;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(sheet, x, y, side, side);
  ctx.strokeStyle = '#3b3428'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 0.5, y - 0.5, side + 1, side + 1);
}
window.addEventListener('resize', draw);
draw();

// Debug handle (CLAUDE.md): tests read the game from here.
window.__ws = { VERSION, seed, terrain, draw };

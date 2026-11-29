const svg = document.querySelector('#map');
const caption = document.querySelector('#caption');
const rim = document.querySelector('#active-line');
const cut = document.querySelector('#active-image');
const clip = document.querySelector('#clip-shape');
const data = JSON.parse(document.querySelector('#zone-data').textContent);
const byId = new Map(data.zones.map(zone => [zone.slug, zone]));
const index = new Image();
let pixels;
let active = null;
let pinned = null;
let inputMode = 'pointer';

index.onload = () => {
  const canvas = document.createElement('canvas');
  canvas.width = data.width;
  canvas.height = data.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(index, 0, 0);
  pixels = context.getImageData(0, 0, data.width, data.height).data;
};
index.src = data.index;

function zoneAt(clientX, clientY, fallback) {
  if (!pixels) return fallback?.closest?.('[data-zone]')?.dataset.zone || null;
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;
  const p = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  const x = Math.floor(p.x), y = Math.floor(p.y);
  if (x < 0 || y < 0 || x >= data.width || y >= data.height) return null;
  return data.zones[pixels[(y * data.width + x) * 4] - 1]?.slug || null;
}

const cached = new Map();
function imageFor(id) {
  if (!cached.has(id)) {
    const img = new Image();
    img.src = 'assets/' + id + '.png';
    cached.set(id, img.decode().then(() => img).catch(error => {
      cached.delete(id);
      throw error;
    }));
  }
  return cached.get(id);
}

function show(id) {
  if (active === id) return;
  active = id;
  svg.dataset.active = id || '';
  svg.classList.toggle('is-active', Boolean(id));
  cut.setAttribute('visibility', 'hidden');
  if (!id) {
    caption.textContent = '';
    return;
  }
  const z = byId.get(id);
  caption.textContent = z.name;
  rim.setAttribute('href', '#shape-' + id);
  clip.setAttribute('href', '#shape-' + id);
  // The clipped context gives immediate feedback while the lossless PNG decodes.
  imageFor(id).then(() => {
    if (active !== id) return;
    for (const attr of ['x', 'y', 'width', 'height']) cut.setAttribute(attr, z[attr]);
    cut.setAttribute('href', 'assets/' + id + '.png');
    cut.setAttribute('visibility', 'visible');
  }).catch(() => {});
}

svg.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  inputMode = 'pointer';
  const id = zoneAt(event.clientX, event.clientY, event.target);
  svg.style.cursor = id ? 'pointer' : '';
  if (!pinned) show(id);
});
svg.addEventListener('pointerleave', () => {
  if (!pinned && inputMode === 'pointer') show(null);
});
svg.addEventListener('click', event => {
  const id = zoneAt(event.clientX, event.clientY, event.target);
  pinned = pinned === id ? null : id;
  show(pinned);
});
svg.addEventListener('focusin', event => {
  const id = event.target.closest?.('[data-zone]')?.dataset.zone;
  if (!id) return;
  inputMode = 'keyboard';
  pinned = null;
  show(id);
});
svg.addEventListener('focusout', event => {
  if (!pinned && !svg.contains(event.relatedTarget)) show(null);
});
svg.addEventListener('keydown', event => {
  const id = event.target.closest?.('[data-zone]')?.dataset.zone;
  if (!id || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  pinned = pinned === id ? null : id;
  show(pinned);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    pinned = null;
    show(null);
  }
});

if (new URLSearchParams(location.search).get('verify') === 'zones') {
  const script = document.createElement('script');
  script.src = 'verify.js';
  document.body.appendChild(script);
}

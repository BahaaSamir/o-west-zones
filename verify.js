// Exercise the rendered SVG targets through the same pointer events as the map.
(async function verify() {
  const results = [];
  const out = document.createElement('pre');
  out.id = 'verification';
  out.setAttribute('aria-live', 'polite');
  out.textContent = 'Checking all neighborhoods…';
  document.body.append(out);
  if (!pixels) await new Promise(resolve => index.addEventListener('load', resolve, { once: true }));
  const matrix = svg.getScreenCTM();
  for (const z of data.zones) {
    try {
      const p = new DOMPoint(...z.sample).matrixTransform(matrix);
      const target = document.elementFromPoint(p.x, p.y);
      if (!target || !svg.contains(target)) throw Error('outside the rendered map');
      target.dispatchEvent(new PointerEvent('pointermove', {
        bubbles: true, pointerType: 'mouse', clientX: p.x, clientY: p.y
      }));
      const image = await imageFor(z.slug);
      await Promise.resolve();
      if (svg.dataset.active !== z.slug || !svg.classList.contains('is-active')) throw Error('wrong zone highlighted');
      if (rim.getAttribute('href') !== '#shape-' + z.slug) throw Error('incorrect outline');
      if (cut.getAttribute('href') !== 'assets/' + z.slug + '.png' || cut.getAttribute('visibility') !== 'visible') throw Error('missing active PNG');
      if (image.naturalWidth !== z.width * (z.assetScale || 2) || image.naturalHeight !== z.height * (z.assetScale || 2)) throw Error('incorrect PNG dimensions');
      results.push({ zone: z.name, pass: true });
    } catch (error) {
      results.push({ zone: z.name, pass: false, reason: error.message });
    }
  }
  svg.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
  const count = results.filter(r => r.pass).length;
  const reset = !svg.dataset.active && !svg.classList.contains('is-active');
  out.textContent = count + '/' + results.length + ' zone hovers passed · pointer exit ' + (reset ? 'passed' : 'failed') + '\n' +
    results.map(r => (r.pass ? '✓ ' : '✗ ') + r.zone + (r.reason ? ' · ' + r.reason : '')).join('\n');
  out.dataset.passed = String(count === results.length && reset);
})();

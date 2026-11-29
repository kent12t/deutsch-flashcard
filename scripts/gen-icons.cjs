// Renders PWA icons into public/ using Playwright. Run: node scripts/gen-icons.cjs
const { chromium } = require('playwright');
const path = require('path');

const mark = (size, pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#f7f2e9"/>
<g transform="translate(256 256) scale(${pad}) translate(-256 -256)">
<clipPath id="c"><rect x="96" y="136" width="320" height="240" rx="28"/></clipPath>
<g clip-path="url(#c)"><rect x="96" y="136" width="320" height="80" fill="#1c1a17"/><rect x="96" y="216" width="320" height="80" fill="#d7263d"/><rect x="96" y="296" width="320" height="80" fill="#f2b705"/></g>
</g></svg>`;

(async () => {
  const b = await chromium.launch();
  const out = [['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['icon-maskable-512.png', 512, 0.7]];
  for (const [name, size, pad] of out) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<body style="margin:0;line-height:0">${mark(size, pad)}</body>`);
    await p.screenshot({ path: path.join(__dirname, '..', 'public', name) });
  }
  await b.close();
})();

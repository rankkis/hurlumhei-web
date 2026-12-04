// Renders the CV on the person card as print-friendly PDFs into public/cv/.
// Usage: start the site (npm start), then: npm run cv:pdf [-- http://localhost:4200]
// Needs Playwright with Chromium installed, locally or globally (CommonJS, so NODE_PATH works).
const { chromium } = require('playwright');

const base = process.argv[2] ?? 'http://localhost:4200';
const targets = [
  { path: '/people/jarkkopeltola', out: 'public/cv/jarkko-peltola-cv.pdf' },
  { path: '/en/people/jarkkopeltola', out: 'public/cv/jarkko-peltola-cv-en.pdf' },
];

// Light palette and only the person card and CV on the page.
const printCss = `
  :root {
    --bg: #ffffff; --surface: #ffffff; --surface-2: #eef1ee;
    --line: #dde2de; --line-2: #d0d6d2; --line-3: #c2c9c4;
    --text: #111512; --text-2: #2c332e; --muted: #3d4540; --faint: #5b645e;
    --accent: #3f6b00; color-scheme: light;
  }
  html, body, .section--alt { background: #fff !important; }
  .skip, .topbar, .hero, .facts, #services, #projects, #contact, .footer,
  .person__links, .person__actions { display: none !important; }
  #people > .wrap { padding-block: 0 !important; }
  .section__title, .section { border: 0 !important; }
  .section__title { display: none !important; }
  .cv-contact { margin-top: 12px; font-size: 14px; color: var(--text-2); }
  .person { border: 0 !important; padding: 0 !important; gap: 32px !important; }
  .portrait, .portrait img { width: 140px !important; height: 140px !important; flex-basis: 140px !important; }
  .portrait__block { inset: 8px -8px -8px 8px !important; }
  .timeline__head img { filter: invert(1); }
  .cv { margin-top: 32px !important; gap: 32px !important; }
  li, .person { break-inside: avoid; }
`;

(async () => {
  const browser = await chromium.launch();
  for (const { path, out } of targets) {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1400 } });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: printCss });
    // Contact line under the name, so the PDF stands on its own when forwarded.
    await page.evaluate(() => {
      const meta = document.querySelector('.person__meta');
      const line = document.createElement('div');
      line.className = 'cv-contact';
      line.textContent = 'jarkko.peltola@hurlumhei.xyz · +358 44 223 1235 · hurlumhei.xyz';
      meta?.after(line);
    });
    await page.emulateMedia({ media: 'screen' });
    await page.pdf({
      path: out,
      format: 'A4',
      printBackground: true,
      margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
    });
    console.log('Wrote', out);
  }
  await browser.close();
})();

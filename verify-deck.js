// Audits simple-past-deck.html against the Datashow projection constraints.
// Usage: node verify-deck.js   (requires Playwright + Chromium)
const path = require('path');
const { chromium } = require('playwright');

const SAFE = { left: 192, right: 1728, top: 108, bottom: 780 };
const TEXT_COLORS = ['rgb(15, 23, 42)', 'rgb(29, 78, 216)'];      // #0F172A, #1D4ED8
const BG_COLORS = ['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)'];      // transparent, #FFFFFF
const SVG_FILLS = ['#0F172A', '#1D4ED8', '#FFFFFF', '#F8FAFC', '#0B0F19', 'none'];
const PT = 4 / 3;                                                   // px per pt at 96 dpi

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('file://' + path.resolve(__dirname, 'simple-past-deck.html'));

  const count = await page.$$eval('.slide', s => s.length);
  let failures = 0;

  for (let i = 0; i < count; i++) {
    const r = await page.evaluate(({ i, SAFE, TEXT_COLORS, BG_COLORS, SVG_FILLS, PT }) => {
      const slide = document.querySelectorAll('.slide')[i];
      const errs = [];
      const rootCss = getComputedStyle(slide);
      if (slide.offsetWidth !== 1920 || slide.offsetHeight !== 1080) errs.push('root not 1920x1080');
      if (rootCss.overflow !== 'hidden' || rootCss.backgroundColor !== 'rgb(255, 255, 255)') errs.push('root overflow/background wrong');

      const sizes = new Set();
      for (const el of slide.querySelectorAll('*')) {
        const b = el.getBoundingClientRect();
        if (b.width === 0 && b.height === 0) continue;
        if (b.left < SAFE.left - 0.5 || b.right > SAFE.right + 0.5 || b.top < SAFE.top - 0.5 || b.bottom > SAFE.bottom + 0.5)
          errs.push(`<${el.tagName.toLowerCase()}> outside safe zone: ${Math.round(b.left)},${Math.round(b.top)} → ${Math.round(b.right)},${Math.round(b.bottom)}`);
        if (el.tagName === 'HR') errs.push('<hr> found');

        if (el instanceof SVGElement) {
          for (const attr of ['fill', 'stroke']) {
            const v = el.getAttribute(attr);
            if (v && !SVG_FILLS.includes(v.toUpperCase().replace('NONE', 'none'))) errs.push(`svg ${attr} ${v} off-palette`);
          }
          continue;
        }
        const cs = getComputedStyle(el);
        for (const side of ['Top', 'Right', 'Bottom', 'Left'])
          if (parseFloat(cs['border' + side + 'Width']) > 0) errs.push(`border on <${el.tagName.toLowerCase()}>`);
        if (cs.boxShadow !== 'none') errs.push('box-shadow found');
        if (cs.outlineStyle !== 'none') errs.push('outline found');
        if (!cs.textDecorationLine.includes('none')) errs.push('text-decoration found');
        if (!BG_COLORS.includes(cs.backgroundColor)) errs.push(`background ${cs.backgroundColor} off-palette`);

        const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
        if (hasText) {
          const pt = Math.round(parseFloat(cs.fontSize) / PT * 10) / 10;
          sizes.add(pt);
          if (pt < 24) errs.push(`text below 24pt (${pt}pt)`);
          if (!((pt >= 44 && pt <= 48) || (pt >= 32 && pt <= 36))) errs.push(`${pt}pt outside headline/body tiers`);
          if (parseInt(cs.fontWeight, 10) < 700) errs.push('text not bold');
          if (!TEXT_COLORS.includes(cs.color)) errs.push(`text color ${cs.color} off-palette`);
        }
      }

      const words = slide.innerText.split(/\s+/).filter(t => /[\p{L}\p{N}]/u.test(t));
      if (words.length > 15) errs.push(`${words.length} words (> 15)`);
      if (words.length !== Number(slide.dataset.words)) errs.push(`word count ${words.length} ≠ declared ${slide.dataset.words}`);

      // Schema geometry
      const boxes = sel => [...slide.querySelectorAll(sel)].map(e => e.getBoundingClientRect());
      const cards = boxes('.safe > div > div').filter(b => Math.round(b.width) === 696);
      if (cards.length === 2) {
        if (cards.some(c => Math.round(c.height) !== 540)) errs.push('card height ≠ 540');
        if (Math.round(cards[1].left - cards[0].right) !== 64) errs.push('card gap ≠ 64');
      }
      const img = boxes('.safe > div').find(b => Math.round(b.width) === 960);
      if (img) {
        if (Math.round(img.height) !== 600) errs.push('image height ≠ 600');
        const text = boxes('.safe > div').find(b => b.left > img.right);
        if (!text || Math.round(text.left - img.right) !== 64) errs.push('image→text gap ≠ 64');
      }

      return { words: words.length, sizes: [...sizes].sort((a, b) => b - a), errs, schema: cards.length === 2 ? 'C' : img ? 'B' : '-' };
    }, { i, SAFE, TEXT_COLORS, BG_COLORS, SVG_FILLS, PT });

    failures += r.errs.length;
    console.log(`Slide ${i + 1}: ${r.errs.length ? 'FAIL' : 'PASS'} | words ${r.words} | sizes ${r.sizes.join('/') || '—'}pt | geometry check ${r.schema}`);
    r.errs.forEach(e => console.log('   - ' + e));
    await page.screenshot({ path: path.join(process.env.SHOT_DIR || __dirname, `slide-${i + 1}.png`) });
    await page.keyboard.press('ArrowRight');
  }

  // Keyboard navigation
  const idx = () => page.$$eval('.slide', s => s.findIndex(x => x.classList.contains('active')));
  const atEnd = await idx();
  await page.keyboard.press('ArrowLeft');
  const back = await idx();
  const navOk = atEnd === count - 1 && back === count - 2;
  if (!navOk) failures++;
  console.log(`Keyboard nav: ${navOk ? 'PASS' : 'FAIL'} (clamped at ${atEnd + 1}, ArrowLeft → ${back + 1})`);

  await browser.close();
  console.log(failures ? `\n${failures} violation(s)` : '\nAll constraints verified.');
  process.exit(failures ? 1 : 0);
})();

// Presses every link on the Brindleaf policy and says where each went, at 2 widths.
// Run: node control/cards/<this card>/press.mjs [address, default the local preview]
// Settles: does every link a player can press on that page open the right page?
import puppeteer from 'puppeteer-core';
import { chromiumPath } from '../../../scripts/browsers.mjs';

const BASE = process.argv[2] ?? 'http://localhost:5757';
const MAIL = 'mailto:support@metkapstudio.com';

async function open() {
  for (let i = 0; ; i++) {
    try {
      const browser = await puppeteer.launch({ executablePath: chromiumPath(), headless: true });
      return [browser, await browser.newPage()];
    } catch (e) {
      if (i === 3) throw e;
    }
  }
}

let bad = 0;
for (const [width, height] of [[390, 844], [1440, 900]]) {
  const [browser, page] = await open();
  await page.setViewport({ width, height });
  const go = () => page.goto(`${BASE}/privacy/brindleaf/`, { waitUntil: 'load', timeout: 20000 });
  await go();
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (sideways > 0) bad++;
  console.log(width, 'sideways', sideways);
  const count = await page.$$eval('main a', (a) => a.length);
  for (let i = 0; i < count; i++) {
    await go();
    const link = (await page.$$('main a'))[i];
    const href = await link.evaluate((e) => e.href);
    if (href.startsWith('mailto:')) {
      if (href !== MAIL) bad++;
      console.log(width, 'mail, not sent:', href);
      continue;
    }
    // The page answers from the prefetch cache, so no navigation response comes: watch the address.
    const before = page.url();
    await link.click();
    for (let t = 0; t < 60 && page.url() === before; t++) await new Promise((r) => setTimeout(r, 250));
    await page.waitForFunction(() => document.readyState !== 'loading' && document.title, { timeout: 20000 });
    const there = page.url();
    const title = await page.title();
    const status = (await fetch(there)).status;
    if (there === before || status >= 400) bad++;
    console.log(width, status, href, '->', there, '|', title);
  }
  await browser.close();
}
console.log(bad, 'bad');
process.exit(bad ? 1 : 0);

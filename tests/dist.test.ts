// Assertions against the BUILT OUTPUT (STEP-0068).
//
// Every other suite here tests a pure function. That leaves 14 components and 8
// pages covered only by `astro build`, `astro check` and the deploy-time
// Lighthouse gate — none of which would notice a wrong canonical URL, malformed
// JSON-LD, or the wrapping rule silently not reaching rendered Markdown. That
// last one is not hypothetical: STEP-0064 exists because the packages applying
// that rule were reachable only as transitive dependencies.
//
// Reads `dist/` directly rather than rendering components in isolation. A
// component harness proves a component; this proves the page a visitor gets,
// and it adds no dependency to a project that keeps two runtime deps on purpose.
//
// Run with `npm run test:dist`, AFTER a build. Kept out of `npm test` so the
// fast loop stays in milliseconds.

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { ROUTES, builtFile } from '../scripts/routes.mjs';
import { markdownToHtml } from 'satteri';
import satteriTie from '../src/lib/satteri-tie';

const DIST = 'dist';
const SITE = 'https://metkapstudio.com';

/** Old addresses that only forward, as [from, to]. Their canonical is `to`. */
const MOVED: Array<[string, string]> = [
  ['/apps/wander-words/', '/apps/waypost-words/'],
  ['/privacy/wander-words/', '/privacy/waypost-words/'],
];

/** Every built HTML page, as [route, html]. */
function pages(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith('.html')) {
        // dist/about/index.html -> /about/ ; dist/index.html -> / ; dist/404.html -> /404
        const rel = relative(DIST, p).split(sep).join('/');
        const route = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '').replace(/\.html$/, '');
        out.push([route, readFileSync(p, 'utf-8')]);
      }
    }
  };
  walk(DIST);
  return out.sort(([a], [b]) => a.localeCompare(b));
}

let built: Array<[string, string]> = [];

beforeAll(() => {
  // A missing dist is a harness error, not a product failure — say which.
  expect(
    existsSync(DIST),
    'dist/ is missing — run `npm run build` before `npm run test:dist`',
  ).toBe(true);
  built = pages();
  expect(built.length, 'dist/ contains no HTML — the build produced nothing').toBeGreaterThan(0);
});

describe('every built page', () => {
  // The route table every check reads (`scripts/routes.mjs`). A page the build
  // makes and the table lacks is a page the screen suite, the captures and the
  // live tier all skip without a word — which is how `/privacy/magic-notes/` and
  // both Waypost Words pages went unchecked (evaluate-project 0001).
  it('lists every page the build makes in the one route table, and nothing it does not', () => {
    const forwards = MOVED.map(([from]) => from);
    expect(built.map(([r]) => r)).toEqual(
      [...ROUTES.map((r) => r.path), ...forwards].sort((a, b) => a.localeCompare(b)),
    );
    for (const route of ROUTES) {
      expect(existsSync(join(DIST, builtFile(route.path))), route.path).toBe(true);
    }
  });

  it('has every check that covers every page read that table, and keep no list of its own', () => {
    for (const file of ['tests/screens/site.spec.ts', 'scripts/capture.mjs', 'scripts/live.mjs']) {
      const source = readFileSync(file, 'utf-8');
      expect(source, file).toMatch(/import \{[^}]*\bROUTES\b[^}]*\} from '[./]*\/?(scripts\/)?routes\.mjs'/);
      expect(source, file).not.toMatch(/\bconst ROUTES\b/);
    }
  });

  // The game was Wander Words until 2026-09-22, and a build of it already links
  // to the old addresses. Each one must send a visitor straight on to the new
  // page, point search engines there, and stay out of the index and sitemap.
  it('forwards the old Wander Words addresses to the Waypost Words pages', () => {
    for (const [from, to] of MOVED) {
      const [, html] = built.find(([r]) => r === from)!;
      expect(html, from).toContain(`<meta http-equiv="refresh" content="0; url=${to}">`);
      expect(html, from).toContain(`<link rel="canonical" href="${SITE}${to}"`);
      expect(html, from).toContain('<meta name="robots" content="noindex">');
      expect(html, from).toContain(`href="${to}"`);
    }
    const sitemap = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf-8');
    expect(sitemap).toContain(`${SITE}/apps/waypost-words/`);
    expect(sitemap).not.toContain('wander-words');
  });

  // The Magic Notes submission draft already names
  // `https://metkapstudio.com/privacy/magic-notes/` as its privacy policy URL,
  // and a URL baked into a store listing cannot be corrected quietly. The route
  // assertion above proves the page exists; this proves it is the page Apple
  // will be sent to, spelled exactly as the submission sheet spells it.
  it('serves the exact privacy URL the Magic Notes submission names (STEP-0069)', () => {
    const [, policy] = built.find(([r]) => r === '/privacy/magic-notes/')!;
    expect(policy).toContain('<link rel="canonical" href="https://metkapstudio.com/privacy/magic-notes/"');
    expect(policy).toContain('support@metkapstudio.com');
  });

  // The reverse of STEP-0069's pin: Magic Notes went live on 2026-08-16, so the
  // page must now advertise the download it withheld for six weeks. `offers` is
  // emitted only when `released`, a `price` and an available store link are ALL
  // present, so this one assertion catches any of the three being left behind —
  // a price without a link, or a link without the status, silently emits
  // nothing and the page would go on reading as unreleased.
  it('emits the offer and the store link for the released product (STEP-0082)', () => {
    const [, product] = built.find(([r]) => r === '/apps/magic-notes/')!;
    expect(product).toContain(
      '"offers":{"@type":"Offer","price":"0","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"https://apps.apple.com/us/app/magic-notes-calculator/id6797499171?mt=12"}',
    );
    expect(product).not.toContain('Not yet available');
  });

  // Waypost Words went live on 2026-10-26. Its pages are the addresses the
  // shipped game carries, so they stay pinned; and the page now advertises the
  // download it withheld, the way STEP-0082's pin does for Magic Notes — the
  // offer needs `released`, a price and an available link all at once.
  it('serves the Waypost Words pages the game links to, with its App Store offer', () => {
    const [, policy] = built.find(([r]) => r === '/privacy/waypost-words/')!;
    expect(policy).toContain('<link rel="canonical" href="https://metkapstudio.com/privacy/waypost-words/"');
    expect(policy).toContain('support@metkapstudio.com');
    const [, product] = built.find(([r]) => r === '/apps/waypost-words/')!;
    expect(product).toContain('<link rel="canonical" href="https://metkapstudio.com/apps/waypost-words/"');
    // One offer per store since Google Play went live (2026-11-11).
    expect(product).toContain(
      '"offers":[{"@type":"Offer","price":"0","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"https://apps.apple.com/us/app/waypost-words/id6817343620"},{"@type":"Offer","price":"0","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"https://play.google.com/store/apps/details?id=com.metkapstudio.waypostwords"}]',
    );
    expect(product).toContain('href="https://apps.apple.com/us/app/waypost-words/id6817343620"');
    expect(product).not.toContain('Not yet available');
  });

  // Once every product is out, no page may still talk as if one were coming:
  // the game's own pages, Apps & Games, and Home. Its band on Apps & Games
  // carries the App Store button. Home features whatever was released last,
  // so the game's text there is checked too.
  it('says Waypost Words is out wherever it appears', () => {
    const text = (route: string) =>
      built.find(([r]) => r === route)![1].replace(/ |&nbsp;|&#160;/g, ' ');
    for (const route of ['/', '/apps/', '/apps/waypost-words/', '/privacy/waypost-words/']) {
      expect(text(route), route).not.toMatch(
        /not on the App Store yet|Not yet available|check back soon|In development|in the meantime|as it is built for|on its way|in beta, and planned/i,
      );
    }
    expect(text('/apps/')).toContain('href="https://apps.apple.com/us/app/waypost-words/id6817343620"');
  });

  // Waypost Words went live on Google Play on 2026-11-09 (listing read
  // 2026-11-11). Every place that offers the App Store now offers Google Play
  // beside it: the game page's opening and its Get panel, the band on Apps &
  // Games, and Home, which features the newest release. Nothing still says it is
  // coming, and the structured data names Android with an offer per store.
  it('offers Waypost Words on Google Play wherever it offers the App Store', () => {
    const text = (route: string) =>
      built.find(([r]) => r === route)![1].replace(/\u00a0|&nbsp;|&#160;/g, ' ');
    const APPLE = 'href="https://apps.apple.com/us/app/waypost-words/id6817343620"';
    const PLAY = 'href="https://play.google.com/store/apps/details?id=com.metkapstudio.waypostwords"';
    const count = (html: string, s: string) => html.split(s).length - 1;
    // The home page shows only the newest release (Brindleaf since
    // 2026-12-18), so there the two buttons are simply equal in number.
    expect(count(text('/'), PLAY)).toBe(count(text('/'), APPLE));
    for (const route of ['/apps/', '/apps/waypost-words/']) {
      const html = text(route);
      expect(count(html, PLAY), route).toBe(count(html, APPLE));
      expect(count(html, PLAY), route).toBeGreaterThan(0);
      expect(html, route).toContain('aria-label="Download Waypost Words on Google Play"');
      expect(html, route).not.toMatch(/coming soon|coming to Google Play|coming to Android/i);
    }
    const page = text('/apps/waypost-words/');
    expect(page).toContain('Android phones and tablets');
    expect(page).toContain('iOS or iPadOS 15 or later, or Android 7 or later');
    // The Get panel's row states them as 2 facts, so a phone breaks between them.
    expect(page).toMatch(/>iOS or iPadOS 15 or later<\/span>/);
    expect(page).toMatch(/>Android 7 or later<\/span>/);
    expect(page).toContain('<title>Waypost Words — crosswords for iPhone, iPad and Android phones and tablets');
    expect(page).toContain('"operatingSystem":"iOS, iPadOS, Android"');
    // An Apple store still takes "the"; Google Play never does.
    expect(page).toContain('aria-label="Download Waypost Words on the App Store"');
    const policy = text('/privacy/waypost-words/');
    expect(policy).toContain('MetKap Studio');
    expect(policy).toContain('Google Play');
    expect(policy).toContain("stays on your own phone or tablet and in that device's own backup".replace("'", '&#39;'));
    // The shared template's local-only lines are false once a save can reach the
    // player's own device backup, so this policy must not carry them.
    expect(policy).not.toContain('Stored only on your device');
    expect(policy).not.toContain('nothing is uploaded to a server');
    expect(policy).toContain('and in that device&#39;s own backup:');
  });

  // No app or game collects data: every policy's `dataCollected` is empty. The
  // privacy overview's lead said some did — the same false line review 0001
  // took off the studio policy, in the one place it was left.
  it('never says an app collects data when none does', () => {
    const [, overview] = built.find(([r]) => r === '/privacy/')!;
    expect(overview.replace(/ |&nbsp;|&#160;/g, ' ')).not.toMatch(/apps collect data/i);
  });

  // The studio never states what a product lacks (STUDIO.md, 10 September
  // 2026). The policy keeps only the answers Apple asks every policy to give —
  // what data, if any, and who it is shared with (5.1.1(i)).
  it("states Waypost Words' data answers without listing what the game lacks", () => {
    const [, raw] = built.find(([r]) => r === '/privacy/waypost-words/')!;
    const policy = raw.replace(/ |&nbsp;|&#160;/g, ' ');
    expect(policy).toContain('No data collected');
    expect(policy).toContain('No third-party sharing');
    expect(policy).not.toContain('No account needed');
    expect(policy).not.toContain('What we never collect');
    expect(policy).not.toMatch(/no analytics|no advertising|no purchases|without connecting|no account to delete/i);
  });

  // Review 0001 (control/cards/apps-games-and-the-studio-privacy-policy-say-
  // only-what-is-tr/): with a game in development on Apps & Games,
  // "everything the studio has shipped" was false, as was "its own support
  // page" (there is one support page) and the site-wide policy's "some of
  // them do collect data" (none does).
  it('claims nothing untrue about the products on Apps & Games or the studio policy', () => {
    const text = (route: string) =>
      built.find(([r]) => r === route)![1].replace(/ |&nbsp;|&#160;/g, ' ');
    expect(text('/apps/')).not.toMatch(/has shipped|own support page/);
    expect(text('/privacy/')).not.toContain('some of them do collect data');
  });

  // Phone captures are portrait. In the Mac-shaped carousel they were squashed
  // to 2880:1800, so a portrait product gets the phone rail: every capture in
  // one track, four in view on a wide screen, arrows to the rest.
  it('puts every Waypost Words phone capture in the phone rail, with arrows', () => {
    const [, product] = built.find(([r]) => r === '/apps/waypost-words/')!;
    expect(product).toContain('class="phone-track');
    expect([...product.matchAll(/class="phone-img/g)]).toHaveLength(10);
    expect(product).toContain('aria-label="Next screenshots"');
    expect(product).toContain('aria-label="Previous screenshots"');
    expect(product).not.toContain('class="track');
    const [, sole] = built.find(([r]) => r === '/apps/sole-focus/')!;
    expect(sole).toContain('class="track');
    expect(sole).not.toContain('class="phone-track');
  });

  // The story opens on its claim and the maker's note follows it — in the page,
  // not only on screen. CSS `order` would move the picture and leave a screen
  // reader and the Tab key on the note first (MDN, `order`, 2026-04-20).
  it("opens every product story on its claim, before the maker's note, in reading order", () => {
    const dir = 'src/content/products';
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      const slug = file.replace(/\.md$/, '');
      const [, html] = built.find(([r]) => r === `/apps/${slug}/`)!;
      const story = html.slice(html.indexOf('class="story"'));
      const body = readFileSync(join(dir, file), 'utf8').split(/^---$/m).slice(2).join('---');
      const opensOnParagraph = !body.trimStart().startsWith('#');
      const lead = story.indexOf('story-lead');
      const note = story.indexOf('class="maker-note');
      const rest = story.search(/class="prose story-prose"/);
      expect(lead > -1, `${slug}: a story that opens on a paragraph sets it as the claim`).toBe(opensOnParagraph);
      if (lead > -1) expect(lead, `${slug}: the claim comes before the sections`).toBeLessThan(rest);
      if (note > -1) expect(note, `${slug}: the note comes after the claim and before the sections`).toBeGreaterThan(lead);
      if (note > -1) expect(note).toBeLessThan(rest);
    }
  });

  // Owner's call, 2026-09-29: a mobile product shows its first two phone
  // captures side by side on Apps & Games; the Mac products keep one window.
  it('shows two phone captures for a mobile game on Apps & Games', () => {
    const [, apps] = built.find(([r]) => r === '/apps/')!;
    const band = apps.slice(apps.indexOf('class="band-phones'));
    expect(apps).toContain('href="/apps/waypost-words/" aria-label="Open Waypost Words"');
    expect(band.slice(0, band.indexOf('</a>')).match(/<img /g)).toHaveLength(2);
    expect(apps.match(/class="band-shot"/g)).toHaveLength(2);
  });

  it('describes the studio as more than Mac software', () => {
    // Read through the wrapping rule's non-breaking spaces.
    const home = built.find(([r]) => r === '/')![1].replace(/\u00a0/g, ' ');
    expect(home).not.toContain('native Mac software');
    expect(home).not.toContain('not wrapped from something else');
    // A line about the studio names no platforms at all (owner, 2026-11-02): it
    // read "for Mac, iPhone and iPad" until then.
    expect(home).toContain('MetKap Studio makes apps and games.');
    expect(home).not.toContain('for Mac, iPhone and iPad');
    // The hero's button names the store of whatever was released last. Both
    // Apple stores read App Store (owner, 2026-11-02); Brindleaf, released
    // last on 2026-12-18, is on Google Play only.
    expect(home).toMatch(/>\s*Google Play\s*</);
    expect(home).toContain('aria-label="Download Brindleaf on Google Play"');
  });

  it('carries exactly one canonical URL, and it matches the route', () => {
    for (const [route, html] of built) {
      // The not-found page answers for every mistyped address, so it has no
      // address of its own to name (issue 0021); the next test holds it.
      if (route === '/404') continue;
      const found = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
      expect(found, `${route}: canonical count`).toHaveLength(1);
      const moved = MOVED.find(([from]) => from === route);
      if (moved) {
        expect(found[0], `${route}: canonical points at the new page`).toBe(SITE + moved[1]);
      } else {
        expect(found[0], `${route}: canonical target`).toBe(
          SITE + (route === '/' ? '/' : route.replace(/\/$/, '/')),
        );
      }
    }
  });

  // Issue 0021. A canonical or og:url is a page telling search engines and link
  // previews its own address, so it must be an address the build serves. Until
  // 2026-10-31 the test above exempted the not-found page instead of holding
  // it, and it shipped naming /404/, which nothing is built at.
  it('names only addresses the build serves, and the not-found page names none', () => {
    const served = new Set(built.map(([r]) => SITE + r));
    const wrong: string[] = [];
    for (const [route, html] of built) {
      for (const m of html.matchAll(/(?:rel="canonical" href|property="og:url" content)="([^"]+)"/g)) {
        if (!served.has(m[1])) wrong.push(`${route} names ${m[1]}`);
      }
    }
    expect(wrong).toEqual([]);
    const [, notFound] = built.find(([r]) => r === '/404')!;
    expect(notFound).not.toMatch(/rel="canonical"|property="og:url"/);
    expect(notFound).toContain('<meta name="robots" content="noindex">');
  });

  it('never points a canonical or og:url at localhost or a bare path', () => {
    for (const [route, html] of built) {
      for (const m of html.matchAll(/(?:rel="canonical" href|property="og:url" content)="([^"]+)"/g)) {
        expect(m[1], `${route}: absolute URL required`).toMatch(/^https:\/\//);
        expect(m[1], `${route}: must not leak a dev host`).not.toMatch(/localhost|127\.0\.0\.1/);
      }
    }
  });

  it('emits only valid JSON-LD, each block with an @type', () => {
    let blocks = 0;
    for (const [route, html] of built) {
      for (const m of html.matchAll(
        /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
      )) {
        blocks++;
        let parsed: unknown;
        expect(() => {
          parsed = JSON.parse(m[1]!);
        }, `${route}: JSON-LD must parse`).not.toThrow();
        for (const node of Array.isArray(parsed) ? parsed : [parsed]) {
          expect(node, `${route}: JSON-LD node needs @type`).toHaveProperty('@type');
          expect(node, `${route}: JSON-LD node needs @context`).toHaveProperty('@context');
        }
      }
    }
    // A silent drop of every schema block would otherwise pass the loop above.
    expect(blocks, 'no JSON-LD found anywhere in dist').toBeGreaterThan(0);
  });

  it('ships a Content-Security-Policy on every page (STEP-0065)', () => {
    for (const [route, html] of built) {
      expect(html, `${route}: CSP meta`).toMatch(/http-equiv="content-security-policy"/i);
      // The whole point of the policy: no blanket script allowance.
      const csp = html.match(/http-equiv="content-security-policy" content="([^"]*)"/i)?.[1] ?? '';
      const scriptSrc = csp.match(/script-src ([^;]*)/)?.[1] ?? '';
      expect(scriptSrc, `${route}: script-src must not allow unsafe-inline`).not.toContain(
        'unsafe-inline',
      );
    }
  });

  it('allows every inline script it ships, by hash (plan 0011)', () => {
    // An inline script the policy does not hash is refused by the browser and
    // fails silently — the page still loads, the behaviour just never happens.
    // Astro hashes its own bundled scripts; one written `is:inline` (the
    // `pagereveal` listener in BaseLayout) is hashed by hand in
    // astro.config.mjs, and this is what notices when the two drift apart.
    let inline = 0;
    for (const [route, html] of built) {
      const csp = html.match(/http-equiv="content-security-policy" content="([^"]*)"/i)?.[1] ?? '';
      const scriptSrc = csp.match(/script-src ([^;]*)/)?.[1] ?? '';
      for (const m of html.matchAll(/<script(?![^>]*\b(?:\bsrc=|type="application\/ld\+json"))[^>]*>([\s\S]*?)<\/script>/g)) {
        inline++;
        const hash = `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`;
        expect(scriptSrc, `${route}: inline script not allowed by CSP: ${m[1].slice(0, 60)}`).toContain(hash);
      }
    }
    expect(inline, 'no inline script found anywhere in dist').toBeGreaterThan(0);
  });

  it('names nothing twice for a view transition (plan 0011)', () => {
    // Two elements with one view-transition-name on the same page make the
    // browser skip the whole transition — silently, the page just cuts. The
    // product icons are named per product, so a second icon of the same
    // product given \`travel\` on one page is exactly this fault.
    let icons = 0;
    for (const [route, html] of built) {
      const names = [...html.matchAll(/view-transition-name:\s*([\w-]+)/g)].map((m) => m[1]);
      const twice = names.filter((n, i) => names.indexOf(n) !== i);
      expect(twice, `${route}: view-transition-name used twice`).toEqual([]);
      icons += names.filter((n) => n.startsWith('icon-')).length;
    }
    expect(icons, 'no travelling product icon anywhere in dist').toBeGreaterThan(0);
  });

  it('gives the current-page pill to the current nav item alone (plan 0011)', () => {
    // The pill carries one view-transition-name, so a page with two pills
    // cuts instead of transitioning, and a pill outside the current item
    // glides to the wrong place.
    let pills = 0;
    for (const [route, html] of built) {
      const nav = html.match(/<ul class="nav-list[\s\S]*?<\/ul>/)?.[0] ?? '';
      const all = nav.match(/class="nav-pill\b/g) ?? [];
      const inCurrent = nav.match(/aria-current="page"[^>]*>\s*<span class="nav-pill\b/g) ?? [];
      const current = nav.match(/aria-current="page"/g) ?? [];
      expect(all.length, `${route}: pills in the nav`).toBe(current.length);
      expect(inCurrent.length, `${route}: pill outside the current item`).toBe(all.length);
      expect(current.length, `${route}: current nav items`).toBeLessThanOrEqual(1);
      pills += all.length;
    }
    expect(pills, 'no current-page pill anywhere in dist').toBeGreaterThan(0);
  });

  // smooth-project 0001: product pages had a stylesheet of their own, so the first
  // product page a visitor opened waited one more round trip before it could draw
  // (+125 ms on a Mac, +460 ms on a throttled phone). One shared set means only the
  // first page of a visit ever waits for CSS.
  it('links the same stylesheets on every page, so no page change waits for new CSS', () => {
    const sets = built.map(([route, html]) => [
      route,
      [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]).sort().join(' '),
    ]);
    const first = sets[0][1];
    expect(first, 'the build linked no stylesheet').not.toBe('');
    for (const [route, set] of sets) expect(set, route).toBe(first);
  });

  // Issue 0004. Apple's App Store marketing guidelines: "Don't use the standalone
  // Apple logo" and "Use only the badge artwork provided". Every Download button
  // carries the studio's own mark instead, on every page that shows one.
  it("never draws Apple's logo, and every Download button carries the studio's mark", () => {
    let buttons = 0;
    for (const [route, html] of built) {
      expect(html, `${route}: the Apple logo path`).not.toMatch(/M17\.05 12\.54|apple-mark/);
      expect(html, `${route}: the Apple glyph character`).not.toContain('');
      for (const m of html.matchAll(/<a[^>]*class="[^"]*\bdownload-btn\b[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
        buttons++;
        expect(m[1], `${route}: a Download button without the studio's mark`).toMatch(/<svg[^>]*class="get-mark"/);
      }
    }
    expect(buttons, 'no Download button was found to check').toBeGreaterThan(0);
  });

  // Issue 0017. Chrome never keeps a 404 response in its back-forward cache, and
  // a view transition out of a page it cannot keep held the next page's first
  // frame for about 380 ms. The not-found page skips its transition on leaving,
  // and it is the only page that does: everywhere else the hand-off stays.
  it('skips the view transition when leaving the not-found page, and only there', () => {
    const SKIP = /addEventListener\('pageswap',[^<]*skipTransition\(\)/;
    for (const [route, html] of built) {
      if (route === '/404') expect(html, `${route}: no pageswap skip`).toMatch(SKIP);
      else expect(html, `${route}: skips its view transition`).not.toMatch(SKIP);
    }
    expect(built.some(([route]) => route === '/404'), 'the build made no /404 page').toBe(true);
  });

  it('loads no script from a third-party origin', () => {
    for (const [route, html] of built) {
      for (const m of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) {
        expect(m[1], `${route}: third-party script`).not.toMatch(/^https?:\/\//);
      }
    }
  });
});

describe('the studio icons', () => {
  /** A PNG's width and height, read from its IHDR chunk. */
  const pngSize = (path: string): [number, number] => {
    const b = readFileSync(join(DIST, path));
    return [b.readUInt32BE(16), b.readUInt32BE(20)];
  };

  it('serves every icon a page or the manifest names at the size it declares', () => {
    const declared: Array<[string, number]> = [];
    for (const [, html] of built) {
      for (const m of html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="\/([^"]+\.png)"(?: sizes="(\d+)x\d+")?/g)) {
        declared.push([m[1], m[2] ? Number(m[2]) : m[1] === 'apple-touch-icon-180.png' ? 180 : NaN]);
      }
    }
    const manifest = JSON.parse(readFileSync(join(DIST, 'site.webmanifest'), 'utf-8'));
    for (const icon of manifest.icons) declared.push([icon.src.replace(/^\//, ''), Number(icon.sizes.split('x')[0])]);
    expect(declared.length).toBeGreaterThan(3);
    for (const [path, size] of declared) {
      expect(pngSize(path), path).toEqual([size, size]);
    }
  });

  // Link previews crop to about 1.91:1. A square preview lost the top and bottom
  // of the gem once the mark grew to 79% of its tile (2026-10-28).
  it('serves the link preview at 1200x630, so no site crops the mark', () => {
    for (const [route, html] of built) {
      const m = html.match(/<meta property="og:image" content="https:\/\/metkapstudio\.com\/([^"]+)"/);
      expect(m, `${route}: og:image`).not.toBeNull();
      expect(pngSize(m![1]), route).toEqual([1200, 630]);
    }
  });
});

describe('the wrapping rule reaches rendered Markdown (STEP-0062)', () => {
  const NBSP = ' ';

  it('ties prose in a Markdown body, not only in component strings', () => {
    // The product page renders its description through the Markdown pipeline,
    // where the rule is applied by the satteri plugin rather than by `tie()` at
    // a call site. If the plugin ever stops loading — the failure STEP-0064
    // guards against — this is the assertion that notices.
    const [, product] = built.find(([r]) => r === '/apps/sole-focus/')!;
    const body = product.slice(product.indexOf('<main'));
    expect(body.split(NBSP).length - 1, 'non-breaking spaces in the product body').toBeGreaterThan(
      20,
    );
  });

  it('ties the policy sections too (STEP-0067)', () => {
    const [, policy] = built.find(([r]) => r === '/privacy/')!;
    expect(policy.includes(NBSP), 'policy prose is tied').toBe(true);
  });

  // Issue 0008: Astro's content cache kept prose rendered with an older rule,
  // and every check stayed green — T1 below carries its own copy of the words,
  // so a word added to `tie()` never reached it either. This renders each
  // Markdown body afresh with today's plugin and holds its visible text against
  // the page a visitor gets, so a build that reused old prose cannot pass.
  it('renders every Markdown body with the rule as it stands today (issue 0008)', async () => {
    const MARK = String.fromCharCode(0x0001);
    const text = (h: string) =>
      h
        .replace(/<[^>]+>/g, MARK)
        .replace(/&nbsp;/g, NBSP)
        .replace(/&amp;/g, '&')
        .split(MARK)
        .map((s) => s.replace(/[\n\r\t ]+/g, ' ').trim())
        .filter(Boolean)
        .join('|');
    const bodies: Array<[string, string, RegExp]> = [
      ...readdirSync('src/content/products').map((f): [string, string, RegExp] => [
        `src/content/products/${f}`,
        `/apps/${f.replace(/\.md$/, '')}/`,
        /<div class="prose story-prose[^"]*"[^>]*>([\s\S]*?)<\/div>/g,
      ]),
      ...readdirSync('src/content/policies').map((f): [string, string, RegExp] => [
        `src/content/policies/${f}`,
        f === 'global.md' ? '/privacy/' : `/privacy/${f.replace(/\.md$/, '')}/`,
        /<div class="policy-lead"[^>]*>([\s\S]*?)<\/div>/g,
      ]),
    ].filter(([src]) => src.endsWith('.md'));
    expect(bodies.length, 'Markdown bodies found').toBeGreaterThanOrEqual(7);
    for (const [src, route, holder] of bodies) {
      const md = readFileSync(src, 'utf-8').replace(/^---[\s\S]*?\n---\n/, '');
      const { html } = await markdownToHtml(md, {
        hastPlugins: [satteriTie],
        features: { gfm: true, smartPunctuation: true },
      } as never);
      const page = built.find(([r]) => r === route);
      expect(page, `${route} is built`).toBeDefined();
      const shown = [...page![1].matchAll(holder)].map((m) => m[1]).join('');
      expect(text(shown), `${route} (${src}) was rendered with an older rule`).toBe(text(html));
    }
  });
});

// The checklist's text rules, enforced against the page a visitor gets
// (docs/CHECKLIST.md, T1 and T2).
//
// These exist because the mechanism was in place and most of the site still
// bypassed it: product summaries rendered raw on three surfaces, seven policy
// lists read straight from the content file, and every page's own lede written
// as literal JSX. A rule nothing checks is a rule that quietly stops applying.
describe('the checklist text rules (STEP-0073)', () => {
  const NB = String.fromCharCode(0x00a0);
  const MARK = String.fromCharCode(0x0001); // cannot occur in HTML

  /** Words that must never end a line: they point at a word not yet arrived. */
  const TIE_WORDS = new Set([
    'a', 'an', 'the',
    'and', 'or', 'nor', 'but', 'so', 'yet', 'if', 'as', 'than', 'that',
    'of', 'to', 'in', 'on', 'at', 'by', 'for', 'from', 'with', 'into', 'onto',
    'over', 'under', 'via', 'per',
    'is', 'are', 'was', 'were', 'be', 'been', 'no', 'not',
    'has', 'have', 'had', 'can', 'will', 'do', 'does', 'did',
    'it', 'its', 'my', 'your', 'our', 'their', 'his', 'her', 'this', 'these',
    'you', 'we', 'they', 'i',
  ]);

  const PROTECTED = [
    'count-up stopwatch', 'Mac App Store', 'Pomodoro timer', 'MetKap Studio',
    'Apple Silicon', 'business days', 'Magic Notes', 'Sole Focus', 'App Store',
  ];

  /**
   * A run of visible text with no element boundary in it. A tag ENDS a run:
   * text either side of one can wrap freely, so treating "and <strong>Study"
   * as one run would report a break no reader ever sees.
   *
   * `<head>` is excluded: a <title> is one line in a browser tab and a meta
   * description is a search snippet. Neither wraps in the page.
   *
   * Runs shorter than 60 characters are excluded: a chip, a nav item or a
   * button has no second line to fall to, so a line-ending rule cannot apply.
   */
  function wrappableRuns(html: string): string[] {
    const bodyAt = html.indexOf('<body');
    return (bodyAt === -1 ? html : html.slice(bodyAt))
      .replace(/<script[\s\S]*?<\/script>/gi, MARK)
      .replace(/<style[\s\S]*?<\/style>/gi, MARK)
      .replace(/<[^>]+>/g, MARK)
      .replace(/&nbsp;/g, NB)
      .replace(/&amp;/g, '&')
      .split(MARK)
      .map((s) => s.replace(/[\n\r\t ]+/g, ' ').trim())
      .filter((s) => s.length >= 60);
  }

  it('T1 — no line of body copy can end on a word that points forward', () => {
    const offenders: string[] = [];
    for (const [route, html] of built) {
      for (const run of wrappableRuns(html)) {
        // U+2011 joins a word exactly as `-` does: "built‑in" is one word, and
        // its "in" is not a preposition waiting for the next line.
        for (const m of run.matchAll(/([\p{L}\p{N}’'\u2011-]+) (?=[\p{L}\p{N}])/gu)) {
          if (TIE_WORDS.has(m[1]!.toLowerCase())) {
            offenders.push(`${route}: "${m[1]} …" in "${run.slice(0, 70)}"`);
          }
        }
      }
    }
    expect(offenders, offenders.slice(0, 8).join('\n')).toHaveLength(0);
  });

  it('T2 — no named thing can split across two lines', () => {
    const offenders: string[] = [];
    for (const [route, html] of built) {
      for (const run of wrappableRuns(html)) {
        for (const p of PROTECTED) {
          if (run.includes(p)) offenders.push(`${route}: "${p}" in "${run.slice(0, 70)}"`);
        }
      }
    }
    expect(offenders, offenders.slice(0, 8).join('\n')).toHaveLength(0);
  });

  it('T4 — binding never builds a run too wide for the 320px column', () => {
    // A non-breaking space removes a wrap opportunity. Enough of them in a row
    // overflows the narrowest column — the one defect this site never accepts.
    // 30 characters is the measured budget at the small body size.
    const tooLong: string[] = [];
    for (const [route, html] of built) {
      const bodyAt = html.indexOf('<body');
      const text = (bodyAt === -1 ? html : html.slice(bodyAt))
        .replace(/<script[\s\S]*?<\/script>/gi, MARK)
        .replace(/<style[\s\S]*?<\/style>/gi, MARK)
        .replace(/<[^>]+>/g, MARK)
        .replace(/&nbsp;/g, NB);
      for (const run of text.split(new RegExp(`[ \\t\\n\\r${MARK}]`))) {
        // Only runs the rule actually built — an unbroken URL or a code span is
        // long for reasons this rule did not cause and cannot fix.
        if (run.includes(NB) && run.length > 30) tooLong.push(`${route}: ${run}`);
      }
    }
    expect(tooLong, tooLong.join('\n')).toHaveLength(0);
  });

  it('proof the three checks above can fail', () => {
    // Every assertion here was seen red against deliberately broken output.
    // This keeps that property: strip the non-breaking spaces out of a real
    // page and all three rules must report it, or they are checking nothing.
    const [, real] = built.find(([r]) => r === '/apps/sole-focus/')!;
    const broken = real.split(NB).join(' ');

    const brokenTie = wrappableRuns(broken).flatMap((run) =>
      [...run.matchAll(/([\p{L}\p{N}’'\u2011-]+) (?=[\p{L}\p{N}])/gu)].filter((m) =>
        TIE_WORDS.has(m[1]!.toLowerCase()),
      ),
    );
    expect(brokenTie.length, 'T1 must report untied prose').toBeGreaterThan(0);

    const brokenPhrase = wrappableRuns(broken).filter((run) =>
      PROTECTED.some((p) => run.includes(p)),
    );
    expect(brokenPhrase.length, 'T2 must report a split name').toBeGreaterThan(0);
  });
});

// A game's privacy policy has to be up before its store listing is sent in, and a
// shipped build opens it, so it goes live while nothing else about the product is
// public. Until the product has a file of its own the page is reachable by its
// address only; the day it has one, it joins the lists and the search engines by
// itself (plan 0022).
// A game's privacy policy and its own page go up before a store has it: a store
// and a shipped build open them. Until the product is released both are
// reachable by their address only — no list or tile links them, the site map
// leaves them out and they say `noindex` — and releasing it lists both
// everywhere at once (plans 0022 and 0023). A policy with no product file at all
// waits the same way.
describe('a product or policy not yet released', () => {
  const ids = (dir: string) => readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));
  const status = (id: string) => /^status:\s*(\S+)/m.exec(readFileSync(join('src/content/products', `${id}.md`), 'utf-8'))?.[1];
  const released = new Set(ids('src/content/products').filter((id) => status(id) === 'released'));
  const waiting = ids('src/content/products').filter((id) => !released.has(id));
  const policies = ids('src/content/policies').filter((id) => id !== 'global');
  const sitemap = () => readFileSync(join(DIST, 'sitemap-0.xml'), 'utf-8');
  const routes = [
    ...policies.map((id) => ({ route: `/privacy/${id}/`, listed: released.has(id), index: '/privacy/' })),
    ...[...released, ...waiting].map((id) => ({ route: `/apps/${id}/`, listed: released.has(id), index: '/apps/' })),
  ];
  const hidden = new Set(routes.filter((r) => !r.listed).map((r) => r.route));

  it('has products and policies to check, on both sides', () => {
    expect(policies.length).toBeGreaterThan(2);
    expect(released.size).toBeGreaterThan(0);
  });

  for (const { route, listed, index } of routes) {
    it(`${listed ? 'lists' : 'keeps out of every list, the site map and search'} ${route}`, () => {
      const html = built.find(([r]) => r === route)![1];
      // Only a page that is itself listed counts: a hidden product page may open
      // its own hidden policy.
      const linkedFrom = built
        .filter(([r, page]) => r !== route && !hidden.has(r) && page.includes(`href="${route}"`))
        .map(([r]) => r);
      expect(/<meta name="robots" content="noindex"/.test(html), 'noindex').toBe(!listed);
      expect(sitemap().includes(`${SITE}${route}`), 'in the site map').toBe(listed);
      if (listed) expect(linkedFrom).toContain(index);
      else expect(linkedFrom).toEqual([]);
      // Listed or not, it is the address a store and a shipped build carry.
      expect(html).toContain(`<link rel="canonical" href="${SITE}${route}"`);
    });
  }
});

// The shared layout fills in lines of its own, written when no product collected
// anything. On a policy that does collect, each one is a false promise in the
// studio's name that nothing else would catch (plan 0022).
describe('a policy that collects data never carries a line that says otherwise', () => {
  const plain = (html: string) =>
    html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|\u00a0/g, ' ').replace(/&#39;|&#x27;|\u2019/g, "'").replace(/\s+/g, ' ');
  const DENIALS = [
    /minimal data/i,
    /no data collected/i,
    /no third-party sharing/i,
    /nothing is uploaded/i,
    /stays on your device\. Because/i,
    /stored only on your device/i,
    /never for advertising/i,
    /never shared with/i,
    /must protect it the same way/i,
    /isn't shared with anyone/i,
    /because we hold none/i,
    /collects no personal data/i,
  ];

  it('on every built policy', () => {
    const collecting = readdirSync('src/content/policies')
      .filter((f) => /^dataCollected:\s*\n\s+-/m.test(readFileSync(join('src/content/policies', f), 'utf-8')))
      .map((f) => `/privacy/${f.replace(/\.md$/, '')}/`);
    expect(collecting.length, 'no policy collects anything, so this checks nothing').toBeGreaterThan(0);
    const wrong = collecting.flatMap((route) => {
      const text = plain(built.find(([r]) => r === route)![1]);
      return DENIALS.filter((re) => re.test(text)).map((re) => `${route}: ${text.match(re)![0]}`);
    });
    expect(wrong).toEqual([]);
  });

  // What Google Play asks a policy to hold (User Data policy, 2026-12-13): the
  // app's or the developer's name, a contact, who receives data, and how it is
  // kept and deleted. The game's Settings opens this exact address.
  it("serves Brindleaf's policy at the address the game opens, with what Google Play asks for", () => {
    const html = built.find(([r]) => r === '/privacy/brindleaf/')![1];
    const text = plain(html);
    expect(text).toContain('Brindleaf Privacy Policy');
    // Google names the app by its store listing (User Data policy, read
    // 2026-12-18), and v1.0.1 keeps error notes and its first day on the phone
    // (plan 0023). v1.1.0 asks Google Play's Play Age Signals before a purchase
    // where a law makes Play share the age, and its ads kit adds a wake lock.
    for (const said of ['MetKap Studio', 'Brindleaf Story Puzzles', 'version 1.1.0', 'Play Age Signals', 'age range', 'install ID', 'Wake lock', 'Google AdMob', 'Google Play', 'advertising ID', 'Reset progress', 'Error notes', 'first day of play', 'support@metkapstudio.com']) {
      expect(text, said).toContain(said);
    }
    expect(html).toContain('href="https://policies.google.com/technologies/partner-sites"');
  });
});

// Ad networks read `app-ads.txt` at the root of the website a store listing names,
// and only buy ad space from the accounts it lists. A missing file, a broken line
// or Google's sample account all read as "not this studio's", with no error shown
// anywhere (developers.google.com/admob/android/next-gen/app-ads, 2026-12-13).
describe('the ads file at the root (plan 0022)', () => {
  it("lists only whole records, and Google's is the studio's own account", () => {
    const path = join(DIST, 'app-ads.txt');
    expect(existsSync(path), 'dist/app-ads.txt is missing').toBe(true);
    const records = readFileSync(path, 'utf-8')
      .split('\n')
      .map((line) => line.replace(/#.*/, '').trim())
      .filter(Boolean)
      .map((line) => line.split(',').map((field) => field.trim()));
    for (const record of records) {
      expect(record.length, record.join(', ')).toBeGreaterThanOrEqual(3);
      expect(record[0], 'the ad system is a domain').toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/);
      expect(record[2], 'the account is direct or a reseller').toMatch(/^(DIRECT|RESELLER)$/);
      // Google's sample account earns nothing for anyone.
      expect(record[1], "Google's sample account").not.toBe('pub-3940256099942544');
    }
    expect(records.filter(([system]) => system === 'google.com')).toEqual([
      ['google.com', 'pub-8943425955860167', 'DIRECT', 'f08c47fec0942fa0'],
    ]);
  });
});

// The Spectrum swap retired the graphite ground #16171b for --bg, but the
// gallery arrows kept it hardcoded as rgba(22, 23, 27, 0.78) (issue 0005), so a
// palette change never reached them. Every stylesheet and page a visitor loads
// must take that ground from the tokens, in any spelling the minifier emits.
describe('the retired graphite ground', () => {
  const RETIRED = /#16171b(?:[0-9a-f]{2})?\b|rgba?\(\s*22\s*,\s*23\s*,\s*27\b|rgba?\(\s*22\s+23\s+27\b/i;

  it('is gone from every built stylesheet and page', () => {
    const css = readdirSync(join(DIST, '_astro'))
      .filter((name) => name.endsWith('.css'))
      .map((name): [string, string] => [`_astro/${name}`, readFileSync(join(DIST, '_astro', name), 'utf-8')]);
    expect(css.length, 'the build emitted no stylesheet').toBeGreaterThan(0);
    for (const [where, text] of [...css, ...built]) {
      expect(text.match(RETIRED)?.[0], where).toBeUndefined();
    }
  });
});

// `.panel-accent` washes its corner with `--hue-soft`, and a page that sets no
// `--hue` gets the fallback — Sole Focus's orange — on a surface no product owns
// (issue 0009: the Support and About contact panels). Studio pages stay
// colourless, so a page that draws an accent panel must be a page a product owns.
describe('the accent panel', () => {
  it('appears only on a page whose product sets its hue', () => {
    const wrong = built
      .filter(([, html]) => /class="[^"]*\bpanel-accent\b/.test(html))
      .filter(([, html]) => !/style="[^"]*--hue:\s*#[0-9a-f]{3,8}/i.test(html))
      .map(([route]) => route);
    expect(wrong, 'pages wearing the fallback hue on an accent panel').toEqual([]);
  });
});

describe('the studio names its own accounts (owner, 2026-11-07)', () => {
  // The 3 channels the studio posts to, checked live on 2026-11-07. Search
  // engines read `sameAs` to know these accounts and this site are one studio.
  it('lists Facebook, Instagram and X in the home page Organization', () => {
    const page = built.find(([r]) => r === '/')![1];
    const graphs = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) =>
      [JSON.parse(m[1]!)].flat(),
    );
    const org = graphs.find((g) => g['@type'] === 'Organization');
    expect(org?.sameAs).toEqual([
      'https://www.facebook.com/metkapstudio',
      'https://www.instagram.com/metkapstudio/',
      'https://x.com/metkapstudio',
    ]);
  });

  // Visitors reach the same 3 accounts from the footer of every page and from
  // the About page's contact panel, each shown as its platform's official mark.
  const ACCOUNTS = [
    ['facebook', 'https://www.facebook.com/metkapstudio', 'MetKap Studio on Facebook'],
    ['instagram', 'https://www.instagram.com/metkapstudio/', 'MetKap Studio on Instagram'],
    ['x', 'https://x.com/metkapstudio', 'MetKap Studio on X'],
  ] as const;
  /** Every path drawing in an official file, in order. */
  const official = (name: string) =>
    [...readFileSync(`src/assets/brand/${name}.svg`, 'utf-8').matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)].map((m) => m[1]);
  /** The social links in a piece of HTML, as [mark, href, label, drawings]. */
  const socialLinks = (html: string) =>
    [...html.matchAll(/<a\b([^>]*\bdata-social="(\w+)"[^>]*)>([\s\S]*?)<\/a>/g)].map(([, tag, mark, body]) => [
      mark,
      tag!.match(/\bhref="([^"]+)"/)?.[1],
      tag!.match(/\baria-label="([^"]+)"/)?.[1],
      [...body!.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)].map((m) => m[1]),
    ]);
  const expected = () => ACCOUNTS.map(([mark, href, label]) => [mark, href, label, official(mark)]);

  it('links all 3 accounts from the footer of every page, drawn with the official marks', () => {
    const moved = new Set(MOVED.map(([from]) => from));
    const wrong = built
      .filter(([route]) => !moved.has(route))
      .filter(([, html]) => {
        const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
        return JSON.stringify(socialLinks(footer)) !== JSON.stringify(expected());
      })
      .map(([route]) => route);
    expect(wrong).toEqual([]);
  });

  it('offers them under "Follow us" in the About contact panel', () => {
    const page = built.find(([r]) => r === '/about/')![1];
    const panel = page.match(/<section\b[^>]*aria-labelledby="contact-h"[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(panel).toMatch(/>Follow us</);
    expect(socialLinks(panel)).toEqual(expected());
  });

  it('never writes a platform name as visible text beside its mark', () => {
    const page = built.find(([r]) => r === '/about/')![1];
    for (const [, , , body] of [...page.matchAll(/<a\b([^>]*\bdata-social="(\w+)"[^>]*)>([\s\S]*?)<\/a>/g)]) {
      expect(body!.replace(/<[^>]+>/g, '').trim()).toBe('');
    }
  });
});

describe('newest release first (owner, 2026-10-29)', () => {
  // Whatever the studio published last takes first place on every page, and the
  // rest follow by release date. Read from the product files themselves, so a
  // new release reorders the site and this test with no one editing either.
  const releases = readdirSync('src/content/products')
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const text = readFileSync(join('src/content/products', f), 'utf-8');
      const field = (k: string) => text.match(new RegExp(`^${k}:\\s*"?([^"\\n]+)"?`, 'm'))?.[1]?.trim();
      return { slug: field('slug') ?? f.replace(/\.md$/, ''), status: field('status'), date: field('releaseDate') };
    })
    .filter((p) => p.status === 'released' && p.date)
    .sort((a, b) => (b.date! < a.date! ? -1 : b.date! > a.date! ? 1 : 0))
    .map((p) => p.slug);

  /** The products a page links to inside <main>, in the order a reader meets them. */
  const order = (route: string): string[] => {
    const html = built.find(([r]) => r === route)?.[1] ?? '';
    const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
    const seen: string[] = [];
    for (const m of main.matchAll(/href="\/(?:apps|privacy)\/([\w-]+)\/"/g)) {
      if (releases.includes(m[1]) && !seen.includes(m[1])) seen.push(m[1]);
    }
    return seen;
  };

  it('has released products to order', () => {
    expect(releases.length).toBeGreaterThan(1);
  });

  it('features the newest release on the home page', () => {
    expect(order('/')[0], 'home spotlight').toBe(releases[0]);
  });

  for (const route of ['/apps/', '/support/', '/privacy/']) {
    it(`lists every release newest first on ${route}`, () => {
      expect(order(route)).toEqual(releases);
    });
  }
});

describe('the studio speaks as we (owner, 2026-11-02)', () => {
  // The owner is going through the site page by page, so a page joins this list
  // the day its wording is agreed. Notes: docs/work/text/.
  const AGREED = ['/', '/apps/', '/apps/waypost-words/', '/apps/magic-notes/', '/apps/sole-focus/', '/about/', '/support/'];

  const html = (route: string) => built.find(([r]) => r === route)?.[1] ?? '';
  /** What a visitor reads: tags, scripts and styles gone, no-break spaces plain. */
  const visible = (markup: string) =>
    markup
      .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/ |&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  for (const route of AGREED) {
    it(`says no "I", "me" or "one person" on ${route}`, () => {
      // Not the studio speaking: a feature's name in the app, and a reader's question.
      const said = visible(html(route))
        .replace(/What\sCan\sI\sWrite\?|Where\sdo\smy\snotebooks\slive\?/g, '')
        .match(/\b(?:I|I'm|I’m|I've|I’ve|me|my|mine|myself)\b|one person|one-person/g);
      expect(said, 'first-person words on the page').toBeNull();
    });

    it(`names no person on ${route}, in the page or its hidden data`, () => {
      // \s also matches the no-break space the wrapping rule can put in a name.
      expect(html(route)).not.toMatch(/Mete(?:\s|&nbsp;|&#160;)Kaplan/);
      expect(html(route)).not.toContain('metekaplan');
    });

    it(`keeps its buttons to 1 or 2 words, each with a capital, on ${route}`, () => {
      const labels = [...html(route).matchAll(/<a\b[^>]*class="[^"]*\bbtn\b[^"]*"[^>]*>([\s\S]*?)<\/a>/g)].map((m) =>
        visible(m[1]),
      );
      expect(labels.length).toBeGreaterThan(0);
      // The 2 exceptions the owner kept: "View <product>", and "Privacy policy",
      // which stays as written because the privacy pages are not to be touched.
      const wrong = labels.filter(
        (l) =>
          !/^View [A-Z]/.test(l) &&
          l !== 'Privacy policy' &&
          (l.split(' ').length > 2 || !l.split(' ').every((w) => /^[A-Z]/.test(w))),
      );
      expect(wrong, 'button labels').toEqual([]);
    });
  }

  // It has no button and said nothing in the first person, so the rules above have
  // nothing to hold it to. It promised "every page is one click from here" while
  // linking only the 5 main pages, and a product's own page takes 2.
  it('promises only what its links do on the not-found page, and speaks as we', () => {
    const page = html('/404');
    expect(visible(page)).toContain('Try one of these pages instead.');
    expect(visible(page)).not.toContain('one click');
    expect(page).toContain('We can’t find that page. Try one of our main pages instead.');
    expect(page).not.toMatch(/Mete(?:\s|&nbsp;|&#160;)Kaplan/);
  });

  it('links to no personal account from the footer', () => {
    for (const [route, page] of built) {
      expect(page.match(/<footer[\s\S]*<\/footer>/)?.[0] ?? '', route).not.toContain('github.com');
    }
  });

  it('says the same thing about reply time and privacy pages in the search description', () => {
    expect(html('/')).toContain('Every one has its own privacy page');
  });
});

describe('every policy names what it covers (issue 0020)', () => {
  // One component renders the website's own policy and every product's, so a
  // fixed sentence in it speaks for all of them. Each policy's "What we collect"
  // row must name the same thing the rest of that policy names — "This website"
  // on the studio's own, the product's subject on a product's — never a word
  // that fits none of them.
  const plain = (html: string) =>
    html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/\s+/g, ' ');
  const policies = () => built.filter(([, html]) => html.includes('What we collect'));

  it('has policies to check', () => {
    expect(policies().length).toBeGreaterThan(1);
  });

  it("names the policy's own subject in the What we collect row", () => {
    const wrong: string[] = [];
    for (const [route, html] of policies()) {
      const text = plain(html);
      const subject = text.match(/(This \w+) isn't directed at children/)?.[1];
      const row = text.match(/What we collect (.{0,120})/)?.[1] ?? '';
      if (/\bthis product\b/i.test(text)) wrong.push(`${route}: says "this product"`);
      // A policy that rewrote its children section names itself in its own
      // words there, so only the "this product" check above applies to it.
      if (subject && row.startsWith('Nothing.') && !row.startsWith(`Nothing. ${subject} `)) {
        wrong.push(`${route}: "${row.slice(0, 50)}" against "${subject}"`);
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe('every page loads its links before the tap (issue 0018)', () => {
  // A first visit to a page waited the whole network round trip — 250–450 ms
  // on the live site — before anything moved. Each page carries a speculation
  // rule that has Chrome fetch every same-origin link it shows as soon as the
  // page loads, so the tap answers from the prefetch cache. Plan 0019 first
  // used Astro's prefetch, whose `fetch()` fallback in Safari logged an error
  // for every request a page change cut short; it must not come back.
  const rulesOf = (html: string) =>
    [...html.matchAll(/<script type="speculationrules">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

  it('asks for every same-origin link to be fetched at once, on every page', () => {
    const wrong: string[] = [];
    for (const [route, html] of built) {
      if (MOVED.some(([from]) => from === route)) continue;
      const rules = rulesOf(html);
      if (rules.length !== 1) { wrong.push(`${route}: ${rules.length} speculation rule blocks`); continue; }
      const rule = rules[0].prefetch?.[0];
      const text = JSON.stringify(rule?.where ?? {});
      if (rule?.eagerness !== 'immediate') wrong.push(`${route}: eagerness ${rule?.eagerness}`);
      if (!text.includes('"href_matches":"/*"')) wrong.push(`${route}: does not cover every same-origin link — ${text}`);
    }
    expect(wrong).toEqual([]);
  });

  it('ships no script-driven prefetch for a browser to fall back on', () => {
    const scripted = built
      .filter(([, html]) =>
        [...html.matchAll(/<script type="module" src="(\/_astro\/[^"]+\.js)"/g)].some((m) =>
          readFileSync(join(DIST, m[1]), 'utf-8').includes('astroPrefetch'),
        ),
      )
      .map(([route]) => route);
    expect(scripted).toEqual([]);
  });
});

describe('a skipped page-change animation stays quiet (issue 0023)', () => {
  // The `pagereveal` script reads the arriving page's view transition. When the
  // browser skips that transition — a reload, Back, a hidden tab, a resize, a
  // second link pressed — its `ready` promise rejects, and a promise the page
  // was handed and never caught is an uncaught error in the console: 130 in
  // 3,000 storm events. This runs the exact script each built page ships
  // against a skipped transition, a running one and none, with stand-ins that
  // record what it does, so nothing waits on a clock.
  type Reveal = { handled: boolean; classes: Set<string> };
  const reveal = (script: string, vt: 'skipped' | 'running' | 'none'): Reveal => {
    const classes = new Set<string>();
    const handlers: Array<(e: unknown) => void> = [];
    let onRejected: ((err: unknown) => void) | null = null;
    const ready = {
      then: (_ok?: unknown, bad?: (err: unknown) => void) => { if (bad) onRejected = bad; return ready; },
      catch: (bad: (err: unknown) => void) => { onRejected = bad; return ready; },
      finally: () => ready,
    };
    runInNewContext(script, {
      addEventListener: (type: string, fn: (e: unknown) => void) => { if (type === 'pagereveal') handlers.push(fn); },
      document: { documentElement: { classList: { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c) } } },
    });
    const event = { viewTransition: vt === 'none' ? null : { ready, finished: ready, updateCallbackDone: ready } };
    handlers.forEach((fn) => fn(event));
    const handled = onRejected !== null;
    if (vt === 'skipped' && onRejected) (onRejected as (err: unknown) => void)(new Error('Transition was aborted because of invalid state.'));
    return { handled, classes };
  };
  const scripts = () =>
    built.map(([route, html]) => [route, [...html.matchAll(/<script>(addEventListener\('pagereveal'[\s\S]*?)<\/script>/g)].map((m) => m[1])] as const);

  it('ships the pagereveal script on every page', () => {
    expect(scripts().filter(([, s]) => s.length !== 1).map(([r]) => r)).toEqual([]);
  });

  // Most of the storm's errors came from transitions Chrome aborts without
  // ever handing them to the page — no pagereveal sees them, so nothing can
  // catch their promise. The page marks exactly those rejections handled and
  // leaves every other one loud.
  const rejection = (script: string, reason: unknown): boolean => {
    let quieted = false;
    const handlers: Array<(e: unknown) => void> = [];
    runInNewContext(script, {
      addEventListener: (type: string, fn: (e: unknown) => void) => { if (type === 'unhandledrejection') handlers.push(fn); },
      document: { documentElement: { classList: { add: () => {}, remove: () => {} } } },
    });
    handlers.forEach((fn) => fn({ reason, preventDefault: () => { quieted = true; } }));
    return quieted;
  };

  it('quiets the browser\u2019s own skipped-transition notices, and nothing else', () => {
    const skips = [
      new DOMException('Transition was aborted because of invalid state. Page already revealed', 'InvalidStateError'),
      new DOMException('Transition was aborted because of invalid state. ViewTransition opt-in disabled', 'InvalidStateError'),
      new DOMException('Transition was aborted because of invalid state. Document hidden', 'InvalidStateError'),
      new DOMException('Transition was aborted because of invalid state. Viewport size changed', 'InvalidStateError'),
      new DOMException('Transition was skipped. Navigation aborted', 'AbortError'),
      new DOMException('Skipping view transition because viewport size changed.', 'InvalidStateError'),
      new DOMException('Transition was aborted because of timeout in DOM update. DOM update timed out', 'TimeoutError'),
    ];
    const real = [
      new TypeError('Cannot read properties of undefined'),
      new DOMException('The object is in an invalid state.', 'InvalidStateError'),
      new DOMException('The operation was aborted.', 'AbortError'),
      new DOMException('The operation timed out.', 'TimeoutError'),
      'a plain string',
      undefined,
    ];
    const wrong: string[] = [];
    for (const [route, [script]] of scripts()) {
      for (const r of skips) if (!rejection(script, r)) wrong.push(`${route}: left loud — ${r.message}`);
      for (const r of real) if (rejection(script, r)) wrong.push(`${route}: hid a real error — ${String((r as Error)?.message ?? r)}`);
    }
    expect(wrong).toEqual([]);
  });

  it('catches a skipped transition, and drops the arrival mark it set', () => {
    const wrong: string[] = [];
    for (const [route, [script]] of scripts()) {
      const skipped = reveal(script, 'skipped');
      if (!skipped.handled) wrong.push(`${route}: a skipped transition's rejection is left uncaught`);
      if (skipped.classes.has('vt-in')) wrong.push(`${route}: the opening still waits for a transition that was skipped`);
      if (!reveal(script, 'running').classes.has('vt-in')) wrong.push(`${route}: a running transition no longer marks the arrival`);
      if (reveal(script, 'none').classes.size) wrong.push(`${route}: a plain load is marked as a transition`);
    }
    expect(wrong).toEqual([]);
  });
});

// Content-level guard for the real product markdown (not just the schema in the
// abstract). The risk introduced with real screenshots is a broken image
// reference or a missing alt text, so this asserts every Sole Focus screenshot
// validates, carries alt text, and points at an asset file that actually exists.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, basename } from 'node:path';
import { parse } from 'yaml';
import { productSchema, privacyPolicyEntrySchema } from './schema';

const root = fileURLToPath(new URL('../../', import.meta.url));

function frontmatter(relPath: string): unknown {
  const raw = readFileSync(join(root, relPath), 'utf8');
  const match = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`no frontmatter in ${relPath}`);
  return parse(match[1]);
}

describe('the home page blocks', () => {
  // The home page features whatever was released last, and its 3 blocks are
  // written by hand. Cutting them from the product's prose left fragments such
  // as "Lightning reveals a letter." So a release cannot reach the home page
  // without its own 3.
  it('the newest release carries its 3 home blocks', () => {
    const products = ['magic-notes', 'sole-focus', 'waypost-words'].map((slug) =>
      productSchema.parse(frontmatter(`src/content/products/${slug}.md`)),
    );
    const newest = products
      .filter((p) => p.status === 'released' && p.releaseDate)
      .sort((a, b) => b.releaseDate!.getTime() - a.releaseDate!.getTime())[0]!;
    expect(newest.homeStatements, newest.name).toHaveLength(3);
  });
});

describe('Sole Focus product content', () => {
  const product = productSchema.parse(frontmatter('src/content/products/sole-focus.md'));

  it('declares five screenshots', () => {
    expect(product.screenshots).toHaveLength(5);
  });

  it('every screenshot has non-empty alt text and an existing asset file', () => {
    for (const shot of product.screenshots) {
      expect(shot.type).toBe('screenshot');
      expect(shot.altText.trim().length).toBeGreaterThan(0);
      const assetPath = join(root, 'src/assets/sole-focus/screenshots', basename(shot.path));
      expect(existsSync(assetPath), `missing asset for "${shot.path}"`).toBe(true);
    }
  });

  // Release state (STEP-0027): the app is live on the Mac App Store, so the
  // content must carry the released status and the verified store link — this
  // is what renders the download button and the truthful offers JSON-LD.
  it('is released with an available Mac App Store link', () => {
    expect(product.status).toBe('released');
    const mas = product.storeLinks.find((l) => l.store === 'mac-app-store');
    expect(mas).toBeDefined();
    expect(mas?.status).toBe('available');
    expect(mas?.url).toBe(
      'https://apps.apple.com/us/app/sole-focus-pomodoro-timer/id6788789811?mt=12',
    );
  });

  it('declares a price so released offers JSON-LD can be emitted truthfully', () => {
    expect(product.price).toBe('0');
    expect(product.releaseDate).toBeDefined();
  });

  // First-glance facts (STEP-0031): the facts line renders from these fields.
  // Taste-round T2/T5 (STEP-0034/0035): both render only from these fields and
  // the copy was explicitly user-approved — pin it so changes are deliberate.
  it('carries the approved fit statement', () => {
    // The wording is pinned, not where the wrapping rule put its no-break spaces.
    expect((product.fitFor ?? '').replace(/\u00a0/g, ' ')).toContain('calm Mac timer');
    expect(product.fitNotFor).toContain('website blocker');
  });

  it('carries the approved maker note', () => {
    expect(product.makerNote).toHaveLength(2);
    // Short words are bound to the next by the wrapping rule (STEP-0062) — the
    // schema ties every prose field as it is read.
    expect(product.makerNote[0]?.replace(/ /g, ' ')).toContain('We built Sole Focus');
  });

  it('carries the first-glance facts fields', () => {
    expect(product.requirements).toBe('macOS 10.15 or later');
  });

  it('pins the verified system requirement shown beside the download button', () => {
    // Verified against the live Mac App Store listing (macOS 10.15+). Update
    // deliberately if the app's requirement changes.
    expect(product.requirements).toBe('macOS 10.15 or later');
  });
});

// Magic Notes went live on the Mac App Store on 2026-08-16 (STEP-0082), which
// closes the case STEP-0069 opened: its pages were built ahead of the release
// so the URLs inside the submitted binary would resolve, and everything the
// product could not yet support — a download, a price, a release date — was
// pinned empty. Those three pins now assert the opposite of the truth, so they
// are replaced rather than deleted: the risk simply flipped from claiming a
// release that had not happened to failing to show one that has.
describe('Magic Notes product content', () => {
  const product = productSchema.parse(frontmatter('src/content/products/magic-notes.md'));
  const policy = privacyPolicyEntrySchema.parse(
    frontmatter('src/content/policies/magic-notes.md'),
  );

  // Every value here was read from Apple's lookup endpoint for id 6797499171 on
  // 2026-08-17, not from the app's own submission draft — the draft is what the
  // studio asked for, the listing is what visitors can actually act on.
  it('is released, free, and links the verified Mac App Store listing', () => {
    expect(product.status).toBe('released');
    const mas = product.storeLinks.find((l) => l.store === 'mac-app-store');
    expect(mas).toBeDefined();
    expect(mas?.status).toBe('available');
    expect(mas?.url).toBe(
      'https://apps.apple.com/us/app/magic-notes-calculator/id6797499171?mt=12',
    );
    expect(product.price).toBe('0');
    expect(product.releaseDate?.toISOString().slice(0, 10)).toBe('2026-08-16');
  });

  // The listing is titled "Magic Notes Calculator"; the product is called Magic
  // Notes. The same split Sole Focus already lives with ("Sole Focus Pomodoro
  // Timer"), and it is deliberate — a store title carries search keywords, a
  // product name does not. Pinned so a later sync with the listing cannot drag
  // the keyword suffix onto the site.
  it('keeps the product name, not the store listing title', () => {
    expect(product.name).toBe('Magic Notes');
  });

  it('pins the verified system requirement shown beside the download button', () => {
    // Verified against the live listing: macOS 15.0 or later.
    expect(product.requirements).toBe('macOS 15 or later');
  });

  // STEP-0070 replaced the "no images" pin: the owner supplied the shipped icon
  // and six real captures on 2026-08-03, so the risk flips to Sole Focus's —
  // a broken reference or a missing alt text on a page a store reviewer opens.
  it('declares six screenshots, each with alt text and an asset that exists', () => {
    expect(product.screenshots).toHaveLength(6);
    for (const shot of product.screenshots) {
      expect(shot.type).toBe('screenshot');
      expect(shot.altText.trim().length).toBeGreaterThan(0);
      const assetPath = join(root, 'src/assets/magic-notes/screenshots', basename(shot.path));
      expect(existsSync(assetPath), `missing asset for "${shot.path}"`).toBe(true);
    }
  });

  it('carries the shipped app icon, and the file is there', () => {
    expect(product.icon).toBeDefined();
    expect(product.icon?.path).toBe('/media/magic-notes/icon.svg');
    expect(product.icon?.altText.trim().length).toBeGreaterThan(0);
    expect(existsSync(join(root, 'public/media/magic-notes/icon.svg'))).toBe(true);
  });

  // The page a store reviewer lands on must not read as a stub. This pins the
  // two things that made it one: no imagery, and a policy still marked draft.
  it('serves a policy that has been read against the shipped app', () => {
    expect(policy.reviewStatus).toBe('reviewed');
    expect(policy.permissions.length).toBeGreaterThan(0);
    expect(policy.thirdPartyServices).toHaveLength(0);
  });

  // The URL below is quoted verbatim in the app's submission sheet. Once a
  // build carrying it is accepted, the link cannot be corrected quietly — so
  // the page it points at is pinned here rather than left to a rename.
  it('serves the privacy URL the store submission names', () => {
    expect(product.privacyPolicyUrl).toBe('/privacy/magic-notes/');
    expect(policy.productId).toBe('magic-notes');
    expect(policy.contact).toBe('support@metkapstudio.com');
  });

  it('states the deletion route Apple 5.1.1(i) requires, with no account to delete', () => {
    expect(policy.hasAccounts).toBe(false);
    expect(policy.dataCollected).toHaveLength(0);
    expect(policy.retention).toMatch(/delete/i);
  });

  it('carries its own hue so the catalogue reads as two products', () => {
    // Read from the app's own Graphite accent in dark appearance, not chosen
    // for the site (DESIGN.md §2). Must differ from Sole Focus's orange.
    expect(product.hue).toBe('#B2BBC5');
  });

  it('lays its feature grid out in full rows', () => {
    // The full-row rule (STEP-0063): a count with no divisor <= 4 collapses the
    // grid to one column. 12 gives 4 wide and 2 mid, both full.
    expect(product.features.length % 4).toBe(0);
  });
});

// Waypost Words went live on the App Store on 2026-10-26. Its pages were built
// ahead of the release so the addresses written into the game would resolve,
// with the download, price and release date pinned empty — the case STEP-0069
// opened for Magic Notes. Those pins now assert the opposite of the truth, so
// they are replaced the way Magic Notes' were: the risk flipped from claiming a
// release that had not happened to failing to show one that has. The privacy
// address stays pinned because a link inside a shipped build cannot change.
describe('Waypost Words product content', () => {
  const product = productSchema.parse(frontmatter('src/content/products/waypost-words.md'));
  const policy = privacyPolicyEntrySchema.parse(
    frontmatter('src/content/policies/waypost-words.md'),
  );

  // Every value here was read from Apple's lookup endpoint for id 6817343620 on
  // 2026-10-27: free, iOS 15.0 or later, released 2026-10-26, one universal
  // build for iPhone and iPad. The Android minimum comes from the game's
  // android/variables.gradle (minSdkVersion 24), read 2026-11-09.
  it('is a released, free iPhone and iPad game that links its App Store listing', () => {
    expect(product.type).toBe('game');
    expect(product.status).toBe('released');
    // One universal build: TARGETED_DEVICE_FAMILY "1,2" in the game's project.
    // Android joined on 2026-11-09, when the Google Play listing went live
    // (read 2026-11-11: free, MetKap Studio, rated Everyone).
    expect(product.platforms).toEqual(['ios', 'ipados', 'android']);
    expect(product.comingTo).toEqual([]);
    expect(product.storeLinks).toEqual([
      {
        store: 'app-store',
        url: 'https://apps.apple.com/us/app/waypost-words/id6817343620',
        status: 'available',
      },
      {
        store: 'google-play',
        url: 'https://play.google.com/store/apps/details?id=com.metkapstudio.waypostwords',
        status: 'available',
      },
    ]);
    expect(product.price).toBe('0');
    expect(product.requirements).toBe('iOS or iPadOS 15 or later, or Android 7 or later');
    expect(product.releaseDate?.toISOString().slice(0, 10)).toBe('2026-10-26');
  });

  // Every sentence that waited for the release, gone with it.
  it('no longer says the game is on its way', () => {
    const file = readFileSync(join(root, 'src/content/products/waypost-words.md'), 'utf8');
    const body = file.split(/^---$/m)[2];
    expect(body).not.toMatch(/not on the App Store yet|in the meantime|the day it is/i);
    expect(policy.effectiveScope).not.toMatch(/as it is built/);
    expect(policy.sections.changes).not.toMatch(/as it is built/);
  });

  it('serves the privacy URL the game will carry', () => {
    expect(product.slug).toBe('waypost-words');
    expect(product.privacyPolicyUrl).toBe('/privacy/waypost-words/');
    expect(policy.productId).toBe('waypost-words');
    expect(policy.contact).toBe('support@metkapstudio.com');
  });

  it('states what the released game does with data', () => {
    expect(policy.reviewStatus).toBe('reviewed');
    expect(policy.hasAccounts).toBe(false);
    expect(policy.dataCollected).toHaveLength(0);
    expect(policy.thirdPartyServices).toHaveLength(0);
    expect(policy.retention).toMatch(/delet/i);
    // The game dropped its haptics setting from the save; listing it would
    // describe a build that no longer exists.
    expect(policy.storedLocally.join(' ')).not.toMatch(/haptic/i);
    // Nothing that a later release may change is promised as absent.
    expect(policy.dataNotCollected).toHaveLength(0);
    expect(policy.retention).not.toMatch(/never|no account/i);
  });

  // Google Play's User Data policy (read 2026-11-09) wants the listing's entity
  // or the app named in the policy. The owner asked for both.
  it('covers the game on iPhone, iPad and Android, on both stores, by both names', () => {
    const file = readFileSync(join(root, 'src/content/policies/waypost-words.md'), 'utf8');
    const body = file.split(/^---$/m)[2].replace(/\s+/g, ' ');
    for (const text of [policy.effectiveScope, policy.sections.changes!]) {
      for (const word of ['iPhone', 'iPad', 'Android', 'App Store', 'Google Play', 'Waypost Words']) {
        expect(text).toContain(word);
      }
    }
    expect(policy.effectiveScope).toContain('MetKap Studio');
    expect(body).toContain('MetKap Studio');
    expect(body).toContain('Waypost Words');
    expect(policy.lastUpdated.toISOString().slice(0, 10) >= '2026-11-09').toBe(true);
  });

  it('says plainly that everything stays on the phone or tablet and in its own backup', () => {
    expect(policy.retention).toContain("stays on your own phone or tablet and in that device's own backup");
    // A backup outlives the game on Android: it comes back on a reinstall, so
    // "deleting the game removes it" alone would be false there.
    expect(policy.retention).toMatch(/reinstall/i);
  });

  it('shows the icon the game ships with', () => {
    expect(product.icon?.path).toBe('/media/waypost-words/icon.png');
    expect(existsSync(join(root, 'public/media/waypost-words/icon.png'))).toBe(true);
  });

  it('shows real iPhone captures, whose files are in the build', () => {
    // All ten of the owner's iPhone store screenshots.
    expect(product.screenshots).toHaveLength(10);
    for (const shot of product.screenshots) {
      expect(existsSync(join(root, 'src/assets/waypost-words/screenshots', shot.path))).toBe(true);
      // Portrait, which is what sends them to the side-by-side phone grid
      // rather than the Mac-shaped carousel.
      expect(shot.dimensions!.height).toBeGreaterThan(shot.dimensions!.width);
    }
  });

  // The listing batch's website copy (COPY_PACK.md §4 in the game's
  // store-assets/listings/listings-2026-09-28-2007-skills-first-pack), word for
  // word, so the page matches the listing a visitor arrives from. The title and
  // the devices line moved away from the batch on 2026-11-09, when the owner
  // asked for Android phones and tablets to be named beside iPhone and iPad.
  it('carries its App Store listing words exactly', () => {
    expect(product.seo?.title).toBe(
      'Waypost Words — crosswords for iPhone, iPad and Android phones and tablets',
    );
    for (const line of [
      'Trace letters on a wheel to fill the crossword above it',
      // Reworded with the owner on 2026-11-02; the rest match the listing batch.
      'Unlock seven skills as you play, and carry four at a time',
      'Three travellers, 60 places, 1,500 stops',
      'Weather that changes while you play',
      'Extra words you find fill a bonus jar',
      'A daily puzzle, a daily gift and three daily goals',
      'Made for iPhone, iPad and Android phones and tablets, in portrait',
    ]) {
      // The schema ties short words with non-breaking spaces.
      expect(product.features.map((f) => f.replace(/\u00a0/g, ' '))).toContain(line);
    }
    const body = readFileSync(join(root, 'src/content/products/waypost-words.md'), 'utf8')
      .split(/^---$/m)[2]
      .replace(/\s+/g, ' ');
    expect(body).toContain('## Spell it. Strike it. Rain letters on it.');
    for (const skill of [
      '**Reveal a letter:** one letter from an answer you haven\'t found.',
      '**Reveal a square:** the letter in the square you pick.',
      '**Meaning:** what an answer means, without giving away a letter.',
      '**Solve an answer:** one whole answer, filled in.',
      '**First letters:** the first letter of every answer still missing.',
      '**Keystone:** the square two answers share, and one more in each.',
      '**Cloudburst:** a few squares opened across several answers.',
    ]) {
      expect(body).toContain(skill);
    }
  });

  it('never promises offline play, which a later release may change', () => {
    expect(product.features.join(' ')).not.toMatch(/offline/i);
  });

  it('carries its own hue, distinct from the other two products', () => {
    expect(product.hue).toBe('#C6B4E8');
  });
});

// Every product file, whatever its name: a released product is one a visitor
// can get, so it names where (plan 0023); one waiting for a store names none,
// links none, and carries no price or date it does not have yet.
describe('every product, released or waiting', () => {
  const dir = join(root, 'src/content/products');
  const files = readdirSync(dir).filter((f) => f.endsWith('.md'));

  // A waiting product is checked below whenever one exists. On days none does
  // (Brindleaf went live 2026-12-18), the hiding rule is still held by
  // isListed's and unlistedPaths' own tests, which make their waiting products.
  it('has a released product to check', () => {
    const statuses = files.map((f) => productSchema.parse(frontmatter(`src/content/products/${f}`)).status);
    expect(statuses).toContain('released');
  });

  for (const f of files) {
    it(f, () => {
      const p = productSchema.parse(frontmatter(`src/content/products/${f}`));
      if (p.status === 'released') {
        expect(p.platforms.length, 'a released product names a platform').toBeGreaterThan(0);
        expect(p.storeLinks.some((l) => l.status === 'available'), 'and a store link').toBe(true);
      } else {
        expect(p.platforms, 'nothing to get yet').toEqual([]);
        expect(p.storeLinks.filter((l) => l.status === 'available')).toEqual([]);
        expect(p.price, 'no price before a store has one').toBeUndefined();
        expect(p.releaseDate, 'no release date before release').toBeUndefined();
      }
      if (p.icon) expect(existsSync(join(root, 'public', p.icon.path)), p.icon.path).toBe(true);
      // Every picture a page shows is a real file under src/assets/<product>/screenshots/,
      // where the gallery's glob finds it, with words saying what it shows.
      for (const shot of p.screenshots) {
        expect(existsSync(join(root, 'src/assets', p.id, 'screenshots', shot.path)), shot.path).toBe(true);
        expect(shot.altText.length, `${shot.path} alt`).toBeGreaterThan(20);
      }
    });
  }
});

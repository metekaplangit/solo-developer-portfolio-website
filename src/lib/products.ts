// Pure product/domain helpers. Operate on plain schema types (not Astro entries)
// so they are decoupled and unit-testable. See docs/ARCHITECTURE.md.
import type { Product, StoreLink } from '../content/schema';
import { tie } from './typography';

/**
 * A product's summary, with the wrapping rule applied (CHECKLIST T1/T2).
 *
 * Read through here by every surface that shows it — the card, the band and the
 * product page all rendered `product.summary` raw, which is why the Sole Focus
 * lead on `/apps/` broke as "…a Pomodoro" with "timer" on the next line. One
 * accessor rather than three call sites: a fourth surface cannot forget.
 */
export function productSummary(product: Product): string {
  return tie(product.summary);
}

/**
 * Whether a product is shown anywhere but its own address. A product's page and
 * its policy go up before a store has it, because the store and a shipped build
 * open them (owner, 2026-12-17); until it is released both are reachable by
 * their address only — in no list, tile, menu or site map, and `noindex`.
 * Releasing it is what lists it, everywhere at once (plan 0023).
 */
export function isListed(product: Pick<Product, 'status'>): boolean {
  return product.status === 'released';
}

/** The products every list on the site may show: the listed ones. */
export function listedProducts<T extends Pick<Product, 'status'>>(products: T[]): T[] {
  return products.filter(isListed);
}

const STATUS_RANK: Record<Product['status'], number> = {
  released: 0,
  beta: 1,
  'in-development': 2,
  planned: 3,
  archived: 4,
};

const STORE_LABELS: Record<StoreLink['store'], string> = {
  'app-store': 'App Store',
  // Buttons are 1 or 2 words (owner, 2026-11-02), and on a Mac the store is
  // called App Store too. The enum stays apart because the links are different.
  'mac-app-store': 'App Store',
  'google-play': 'Google Play',
  steam: 'Steam',
  github: 'GitHub',
  web: 'Website',
  other: 'Link',
};

export function storeLabel(store: StoreLink['store']): string {
  return STORE_LABELS[store];
}

/**
 * The store as a sentence names it after "on": "the App Store", but "Google
 * Play" and "Steam" with no article. Used in the download button's accessible
 * name, which read "on the Google Play" once a second store arrived.
 */
export function storeOnLabel(store: StoreLink['store']): string {
  const label = storeLabel(store);
  return store === 'app-store' || store === 'mac-app-store' ? `the ${label}` : label;
}

/**
 * Every store a visitor can download the product from now, in the order the
 * content file lists them. Each surface that offers a download shows one button
 * per link here, so a product on two stores is offered on both.
 */
export function downloadLinks(product: Product): StoreLink[] {
  return visibleStoreLinks(product).filter((l) => l.status === 'available');
}

/**
 * The product the home page features: whatever the studio released last
 * (owner, 2026-10-29). Publishing a product — `status: released` and its
 * `releaseDate` — is all it takes; nothing is flagged by hand. Undefined
 * until something is released.
 */
export function newestRelease(products: Product[]): Product | undefined {
  const first = sortProducts(products)[0];
  return first?.status === 'released' ? first : undefined;
}

const releaseTime = (p: Product): number => p.releaseDate?.getTime() ?? -Infinity;

/**
 * The one order every list of products on the site uses: released first, and
 * within each status the newest release first, so whatever the studio
 * published last takes first place everywhere and the rest move down by date
 * (owner, 2026-10-29). Undated products follow the dated ones, by name.
 * Stable and pure — does not mutate input.
 */
export function sortProducts(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const byStatus = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    if (byStatus !== 0) return byStatus;
    const byDate = releaseTime(b) - releaseTime(a);
    if (byDate !== 0 && !Number.isNaN(byDate)) return byDate;
    return a.name.localeCompare(b.name);
  });
}

/** Store links a visitor can act on now (hide 'unavailable'). */
export function visibleStoreLinks(product: Product): StoreLink[] {
  return product.storeLinks.filter((link) => link.status !== 'unavailable');
}

/**
 * The visible label for a product's download button: the name of the store it
 * actually opens. It was written in as "Mac App Store" at every call site while
 * every product was a Mac app, which would have put that name on an iPhone
 * game's button — and broken WCAG 2.5.3, because the button's accessible name
 * says "on the App Store". Undefined when there is nothing to download, which
 * leaves DownloadButton rendering nothing.
 */
export function downloadLabel(product: Product): string | undefined {
  const link = visibleStoreLinks(product).find((l) => l.status === 'available');
  return link ? storeLabel(link.store) : undefined;
}

export function hasStoreLinks(product: Product): boolean {
  return visibleStoreLinks(product).length > 0;
}

/**
 * Other products of the same type as `product`, excluding itself, sorted and
 * limited. Pure — safe for unit testing.
 */
export function relatedProducts(
  all: Product[],
  product: Product,
  limit = 3,
): Product[] {
  return sortProducts(
    listedProducts(all).filter((p) => p.id !== product.id && p.type === product.type),
  ).slice(0, limit);
}

const STATUS_LABELS: Record<Product['status'], string> = {
  released: 'Released',
  beta: 'Beta',
  'in-development': 'In development',
  planned: 'Planned',
  archived: 'Archived',
};

export function statusLabel(status: Product['status']): string {
  return STATUS_LABELS[status];
}

/**
 * Human platform labels (review-0001 OPP-04): the schema stores lowercase
 * tokens ('macos'); every user-facing surface and the JSON-LD builder render
 * through this one map so labels can never drift apart.
 */
export const PLATFORM_LABELS: Record<string, string> = {
  macos: 'macOS',
  ios: 'iOS',
  ipados: 'iPadOS',
  android: 'Android',
  windows: 'Windows',
  linux: 'Linux',
  web: 'Web',
  steam: 'Steam',
};

export function platformLabel(platform: string): string {
  return PLATFORM_LABELS[platform] ?? platform;
}

/**
 * The neutral hue a product band falls back to when the product has not
 * authored one. Deliberately the site's own near-white rather than a second
 * chromatic voice: an unclaimed band should read as studio chrome, not as a
 * product whose colour someone forgot to pick.
 */
export const NEUTRAL_HUE = '#f2f3f6';

/**
 * The identity colour a product paints its band with (DESIGN.md §2, One Voice
 * Per Band). Every surface that renders a product band reads the hue through
 * this one function, so a product can never end up with two different colours
 * on two different pages.
 */
export function productHue(product: Product): string {
  return product.hue ?? NEUTRAL_HUE;
}

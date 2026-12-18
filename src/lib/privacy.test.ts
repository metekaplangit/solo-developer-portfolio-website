import { describe, it, expect } from 'vitest';
import { canonicalPrivacyUrl, productPolicyEntries, unlistedPaths, unlistedPolicyPaths } from './privacy';
import type { Product, PrivacyPolicyEntry } from '../content/schema';

function product(overrides: Partial<Product>): Product {
  return {
    id: 'x',
    name: 'X',
    slug: 'x',
    type: 'app',
    status: 'released',
    summary: 's',
    platforms: ['web'],
    storeLinks: [],
    supportUrl: '/support/',
    screenshots: [],
    features: [],
    ...overrides,
  } as Product;
}

function policy(productId: string): PrivacyPolicyEntry {
  return {
    productId,
    title: `${productId} policy`,
    lastUpdated: new Date('2026-06-20'),
    dataCollected: [],
    dataUse: [],
    dataNotCollected: [],
    thirdPartyServices: [],
    storedLocally: [],
    permissions: [],
    retention: 'No data collected; nothing to retain or delete.',
    hasAccounts: false,
    contact: 'support@example.com',
    effectiveScope: 'scope',
    reviewStatus: 'reviewed',
    // No per-section overrides: this fixture exercises URL resolution, and the
    // generated defaults are what a policy carries unless it says otherwise
    // (STEP-0067).
    sections: {},
  };
}

describe('canonicalPrivacyUrl', () => {
  it('uses the explicit policy URL when present', () => {
    expect(
      canonicalPrivacyUrl(product({ privacyPolicyUrl: '/privacy/aurora-notes/' })),
    ).toBe('/privacy/aurora-notes/');
  });

  it('falls back to the global policy URL', () => {
    expect(canonicalPrivacyUrl(product({ privacyPolicyUrl: undefined }))).toBe(
      '/privacy/global/',
    );
  });
});

describe('productPolicyEntries', () => {
  // Shaped like the collection entries the privacy pages actually hold.
  const entries = [policy('global'), policy('aurora-notes'), policy('pixel-drift')].map(
    (data) => ({ data }),
  );

  it('excludes the global entry from per-product policies', () => {
    expect(productPolicyEntries(entries).map((e) => e.data.productId)).toEqual([
      'aurora-notes',
      'pixel-drift',
    ]);
  });

  it('preserves the whole entry, not just its data', () => {
    const withExtras = entries.map((e) => ({ ...e, id: e.data.productId }));
    expect(productPolicyEntries(withExtras).map((e) => e.id)).toEqual([
      'aurora-notes',
      'pixel-drift',
    ]);
  });
});

describe('unlistedPolicyPaths', () => {
  it('names only a policy whose product is not on the site yet, and never the website policy', () => {
    expect(unlistedPolicyPaths(['global', 'aurora-notes', 'pixel-drift'], ['aurora-notes'])).toEqual(['/privacy/pixel-drift/']);
    expect(unlistedPolicyPaths(['global', 'aurora-notes'], ['aurora-notes'])).toEqual([]);
  });
});

// The site map leaves out every page of a product no store has yet, and its
// policy, until it is released (plan 0023). Held here with made-up products,
// so the rule stays checked on days the site has no unreleased product.
describe('unlistedPaths', () => {
  const products = [
    { id: 'out', slug: 'out', status: 'released' },
    { id: 'soon', slug: 'soon-game', status: 'in-development' },
    { id: 'later', slug: 'later', status: 'coming-soon' },
  ];
  const paths = unlistedPaths(['out', 'soon', 'stray'], products);

  it('hides every product not yet released, and its policy', () => {
    expect(paths).toEqual(expect.arrayContaining(['/apps/soon-game/', '/privacy/soon/', '/apps/later/']));
  });

  it('hides a policy with no product at all', () => {
    expect(paths).toContain('/privacy/stray/');
  });

  it('lists a released product and its policy', () => {
    expect(paths).not.toContain('/apps/out/');
    expect(paths).not.toContain('/privacy/out/');
  });

  it('hides no policy a waiting product does not have', () => {
    expect(paths).not.toContain('/privacy/later/');
  });
});

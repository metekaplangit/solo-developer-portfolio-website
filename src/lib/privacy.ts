// Pure privacy-URL resolution. The canonical privacy URL for a product is stable
// and never depends on fragile query params. See docs/DATA_STORAGE.md.
import type { Product } from '../content/schema';

/**
 * Content id of the site-wide policy. Every other policy entry is per-product.
 * Single source of truth for the sentinel — it used to be a bare `'global'`
 * literal repeated across the lib, the pages, and PolicyArticle.
 */
export const GLOBAL_POLICY_ID = 'global';

/** Stable privacy URL for a product: explicit policy URL, else the global page. */
export function canonicalPrivacyUrl(product: Product): string {
  return product.privacyPolicyUrl ?? `/privacy/${GLOBAL_POLICY_ID}/`;
}

/**
 * Per-product policy entries only (excludes the site-wide overview).
 * Takes collection entries rather than unwrapped `.data`, because that is what
 * the privacy pages actually hold — they need the entry to render and to build
 * the route param.
 */
export function productPolicyEntries<T extends { data: { productId: string } }>(
  entries: T[],
): T[] {
  return entries.filter((e) => e.data.productId !== GLOBAL_POLICY_ID);
}

/**
 * The address of every product policy whose product has no file on the site yet.
 *
 * A policy has to be up before its store listing is sent in, so it goes live
 * first, reachable by its address only: no list shows it, it says `noindex`, and
 * the site map leaves it out. Adding the product's own file is what lists it, so
 * nobody has to remember to (plan 0022).
 */
export function unlistedPolicyPaths(policyIds: string[], productIds: string[]): string[] {
  return policyIds
    .filter((id) => id !== GLOBAL_POLICY_ID && !productIds.includes(id))
    .map((id) => `/privacy/${id}/`);
}

/**
 * Every address kept out of the site map: each policy with no product file, and,
 * for each product not yet released, its own page and its policy. Released is
 * the one thing that lists a product (`isListed`, plan 0023).
 */
export function unlistedPaths(
  policyIds: string[],
  products: Array<{ id: string; slug: string; status: string }>,
): string[] {
  const waiting = products.filter((p) => p.status !== 'released');
  return [
    ...unlistedPolicyPaths(policyIds, products.map((p) => p.id)),
    ...waiting.map((p) => `/apps/${p.slug}/`),
    ...waiting.filter((p) => policyIds.includes(p.id)).map((p) => `/privacy/${p.id}/`),
  ];
}

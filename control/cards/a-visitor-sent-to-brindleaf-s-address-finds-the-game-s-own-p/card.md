# A visitor sent to Brindleaf's address finds the game's own page before Google Play has it

bump: minor
screen: @brindleaf
screen: @apps
screen: @home
screen: @privacy-brindleaf
screen: @privacy-index
screen: @support
unproven: Google Play's review of the listing that will name these addresses

Plan 0023, card A, from web-project. `/apps/brindleaf/` is now a real page for
the game, built from the site's own product page, holding only what the game at
`3a5ad1e4` (v1.0.1) backs: its name, what it is, 6 features from its README, its
own icon, and that Android phones and tablets are coming to Google Play, in the
words the site used for Waypost Words. No price, date, screenshot or button. With
no pictures yet, its icon stands large on a wash of its own hue where the gallery
will go, and the closing panel says "coming" once rather than 3 times.

The rule that hides it is general, not about Brindleaf: a product is listed only
once it is released (`isListed` in `src/lib/products.ts`). Until then its page and
its policy answer at their addresses, say `noindex`, sit in no list, tile, home,
support page or privacy index, and stay out of the site map (`unlistedPaths` in
`src/lib/privacy.ts`, read by `astro.config.mjs`). Setting `status: released` lists
both everywhere at once. The schema now lets a product with nothing to download
name no platform; a released one still must, refined in the schema itself.

Proof: the dist test now checks every product page as well as every policy for
`noindex`, the site map and who links to it, and the unit tests pin the rule and
the related tiles. All 7 new or changed tests were seen red with `isListed`
forced to true, and green with the rule. `npm audit --omit=dev` had turned red on
`main` before this card for a new semver advisory (GHSA-rfgr-cjwv-66j6), which
blocked every close; `npm audit fix` moved semver 7.8.5 to 7.8.6 in the lockfile
and nothing else.

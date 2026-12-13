# A Brindleaf player can read its privacy policy at the address the game opens

bump: minor
screen: @privacy-brindleaf
screen: @privacy-waypost-words

Plan 0022, card B. Brindleaf's Settings opens
`https://metkapstudio.com/privacy/brindleaf/`, and Google Play refuses a game
without a working policy, but the address answered 404. It now shows the policy:
what Google's ads and Google Play collect, what stays on the phone, how long
things are kept and how to delete them. Every line was read on 2026-12-13 from
the game's source at v0.240.1 or from Google's own page for the kit named; the
policy file says which beside each block.

The game is not in a store yet, so the page is reachable by its address only. A
policy whose product has no file in `src/content/products/` now says `noindex`
and stays out of the site map, and no list ever showed one. Adding the product's
file is what lists it, with nothing to remember (`unlistedPolicyPaths` in
`src/lib/privacy.ts`).

The shared policy layout had ready-made lines written when no product collected
anything. 3 were false on this page: "Minimal data collected", how every named
service protects data, and "never shared with third-party AI services". The
first now says "Some data collected"; the note under the services shows only what
a policy writes itself. 2 more were waiting to be false: "never for advertising",
shown when a policy listed no uses, and "nothing is uploaded to a server", shown
to any product with a save. A policy that collects data must now list its uses,
and the second line is kept for products that collect nothing. The other 4
policies read word for word as before, held against the build from before.

Tests, seen red on the unfixed code: every policy without a product is out of
the lists, the site map and search, and every one with a product is in them; no
policy that collects data carries a line denying it; the protection line and the
uses rule, in the unit suite. `npm run headless` exit 0, 205 unit and 96
built-output. Every link on the page was pressed at 390 and 1440 wide
(`press.mjs`): 0 bad, no sideways scroll.

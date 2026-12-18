# Check plan 0024 landed, and fix what did not

bump: patch

Plan 0024, card B. Card A (v0.72.0) landed; nothing needed fixing.

- Outcome, live after deploy: `https://metkapstudio.com/apps/brindleaf/` and
  `/privacy/brindleaf/` answer 200 with no `noindex`, and both are in the
  site map. The home page leads with Brindleaf: 4 links to its page, 2
  "Download Brindleaf on Google Play" buttons, its policy. Apps & Games lists
  it first, then Waypost Words, Magic Notes, Sole Focus — newest first. The
  privacy list, Support and Waypost Words' "more games" tile link it; Sole
  Focus and Magic Notes do not, because their tiles show apps only
  (`relatedProducts`, same type).
- Every link on Brindleaf's live page answered 200, Google Play's page for
  com.metkapstudio.brindleaf included.
- The visitor's walk: the listing's website https://metkapstudio.com/apps/ →
  Brindleaf first → its page → Google Play, 200 at each step; the game's own
  Settings address `/privacy/brindleaf/` → the policy, 200, listed.
- Must keep working: the other 3 products' pages 200 with their buttons;
  Brindleaf's policy unchanged by plan 0024 (card A touched no policy file).
- Proof was real: card A ran Scoped Suite Testing (headless, 6 named screens
  and 3 more), the hiding rule's new test was seen red with the rule broken,
  and the home and Brindleaf pages were read cold by 1 fresh helper.

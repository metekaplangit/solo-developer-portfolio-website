# Check plan 0022 landed, and fix what did not

bump: patch

Plan 0022, card C. Both cards landed and nothing needed a fix.

- Card A: `https://metkapstudio.com/app-ads.txt` answers 200 as plain text with
  the studio's one record.
- Card B: `https://metkapstudio.com/privacy/brindleaf/` answers 200, word for word
  as built, with `noindex` and its own canonical. It is absent from the live site
  map, and no other live page says Brindleaf.
- A player's path, from the address in the game's Settings through every link on
  the live page at 390 and 1440 wide: 0 bad, no sideways scroll.
- Where the cards meet: every other live page, `robots.txt` and the ads file
  answer 200 with their own titles. No page promises something this game breaks.
- The proof was real: each new test was seen red on the unfixed code and checks
  every policy, not only this one.
- `npm run test:live` is red only for the Cloudflare script, issue 0002, filed
  before this plan.

The run's report is `docs/skills/link-project/0001-2026-12-13.md`.

# Check plan 0023 landed, and fix what did not

bump: patch
screen: @brindleaf

Plan 0023, card D. Cards A and C landed; card B was dropped on purpose, and the
words on Brindleaf's page were fixed after a cold read.

- Card A (v0.71.0): `https://metkapstudio.com/apps/brindleaf/` answers 200 with
  `noindex` and its own canonical, is absent from the live site map, and none of
  `/`, `/apps/`, `/privacy/`, `/support/`, `/about/`, `/404` or the 3 other
  product pages links to it. Every link on the live page answered 200.
- Card B was not built. `/apps/` already holds every live product's store links
  (4) and the footer holds the 3 social accounts, so a `/links/` page would have
  been a second home for the same job. A profile's single link can open
  `https://metkapstudio.com/apps/`. Its empty branch, never pushed, was deleted.
- Card C (v0.71.1): the live policy shows "Brindleaf Story Puzzles", the error
  notes and the new date, still `noindex`, and `/privacy/` does not list it.
- Where they meet: the hidden page links only its hidden policy, and the
  related tiles on every other product page leave Brindleaf out.
- Cold read: 1 fresh helper read Brindleaf's page from its pictures alone. It
  stopped on "the last one with the finish", met "3 books" and how the game works
  twice, and could not tell what "encores", "crowns" and "21 tables" were. The
  story prose now says something the summary does not, the books' premises stand
  on their own, and the last feature is in plain words. What it said about the
  shared product layout (the spec sheet, the Get panel, a lone "More games" tile)
  is the same on every product page and was left alone. The icon-only picture box
  it called empty is filled by the next card, from the game's Android pictures.
- Proof: `npm run headless` green; deploys 50277915510 and 50278517882 green.

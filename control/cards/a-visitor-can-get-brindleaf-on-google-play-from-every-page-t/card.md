# A visitor can get Brindleaf on Google Play from every page that offers it

bump: minor
screen: @brindleaf
screen: @home
screen: @apps
screen: @privacy-index
screen: @privacy-brindleaf
screen: @support

Plan 0024, card A, from web-project. Google Play answered 200 for
com.metkapstudio.brindleaf on 2026-12-18 in the US, Turkey and the UK, proved
on Waypost Words (200) and an invented package (404). The listing: "Brindleaf
Story Puzzles" by MetKap Studio, free, rated Everyone, "Updated on Dec 18,
2026" on its first release, version 1.1.0, website https://metkapstudio.com/apps/.

Brindleaf is now a released product. Its file says so, with its Google Play
link, free, Android 7 or later (minSdk 24) and released 2026-12-18; the
"coming to Google Play" line is gone. The page, the home page, Apps & Games,
the privacy list, Support, the related tiles, the site map and the structured
data all pick it up through the rules plan 0023 built, newest first: it leads
the home page with 3 statements written from the game's own Google Play
listing. Its pictures are the listing's 8 phone pictures — the storm page the
game set aside (game commit 1df2ebb5) is removed. PRODUCT.md names it.

Tests: 3 pinned the old state. "has products of both kinds" wanted an
unreleased product to exist; it now asks only for a released one, and the
hiding rule moved into `unlistedPaths`' own tests with made-up products, seen
red with the rule broken and green restored. 2 built-page tests named the
newest release's store as Waypost Words' App Store; they now hold Brindleaf's
Google Play button. The listed/unlisted dist test now checks Brindleaf's pages
as listed: in the site map and linked from each index.

The page makes no claim about ads or purchases, as the other products' pages
make none. Google's brand rules (read 2026-12-18) govern badge art and the
name "Google Play"; the site's own text button already says exactly that.

Read cold by 1 fresh helper from the home and Brindleaf pictures: both read
as "get Brindleaf on Google Play". It stopped on "Three books, 300 pages"
over a line that named no book; the line now says "in one … in one … in one".
What it raised about the shared layout — the hero's own Google Play button
beside the band's, the band's second picture repeated in the mosaic, the
facts said in the table and again in the Get panel, the gallery arrow over a
picture, "More games" alone in its row — is the same for every product that
has led the home page and every product page, and is left as it is.

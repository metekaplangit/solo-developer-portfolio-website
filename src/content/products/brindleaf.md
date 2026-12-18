---
id: brindleaf
name: Brindleaf
slug: brindleaf
type: game
# Not on a store yet (plan 0023). Google Play answered 404 for
# com.metkapstudio.brindleaf on 2026-12-18, proved first on Waypost Words (200)
# and an invented package (404). Until a store has it this page and its policy
# are reachable by their address only — no list, no site map, `noindex` — and
# `status: released` is what lists both, everywhere at once (`isListed`).
# Every fact below was read from the game at 3a5ad1e4 (v1.0.1): README.md, its
# AGENTS.md product purpose, android/app/build.gradle and capacitor.config.ts.
# Google Play's listing calls it "Brindleaf Story Puzzles"; under the icon and
# in the game it is Brindleaf, as Sole Focus is here and on its listing.
status: in-development
summary: A story puzzle game. Each picture is dealt as shuffled cards, some face down. Slide and flip them back together, and that page of the story is written in.
# Nothing in `platforms` until a store has it: that list means a visitor can get
# it today. AGENTS.md: "Ships first: Android, on Google Play"; iPhone and iPad
# come later and are not named until they are decided.
platforms: []
comingTo:
  - platform: android
    note: Android phones and tablets are coming to Google Play.
storeLinks: []
# The game's own pale sky, behind the dragon on its icon (#c4e6c1, sampled from
# the icon below). The icon's coral is Sole Focus's band here, and its dark
# green fails contrast as chip text on this stage.
hue: "#C4E6C1"
supportUrl: /support/
privacyPolicyUrl: /privacy/brindleaf/
# The icon the game ships with: master-2880.png in its
# store-assets/icons/icons-google-play-2026-12-17-1543-cobble-sliding-pieces/
# (commit a4f4a3bd), scaled to 384px, twice the largest size this site draws
# it at, as WebP: the painted art is 480 KB as a PNG and 29 KB here.
icon:
  id: brindleaf-icon
  productId: brindleaf
  type: icon
  path: /media/brindleaf/icon.webp
  altText: Brindleaf app icon — a smiling orange dragon, its picture cut into sliding cards on a dark green ground
  licenseOrOwnership: owned
# The game's own Android phone set, store-assets/screenshots/Android/Phone/1–9
# in the game, dropped by the owner on 2026-12-18 (uncommitted there, which the
# game's AGENTS.md makes the current batch), converted to JPEG at 1320 wide.
# Raw captures of the running game: nothing is composited onto them.
screenshots:
  - id: brindleaf-shot-an-attic-page-in-play
    productId: brindleaf
    type: screenshot
    path: 01-brindleaf-an-attic-page-in-play.jpg
    altText: "A Brindleaf page in play: an attic picture cut into cards, some still out of place, a small dragon on one and an anchor on another, with the words “Tamsin packed a blanket, a lantern and a spare pair of socks.” beneath and the moves counter at 7 of 13."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
  - id: brindleaf-shot-a-finished-page-at-the-mill
    productId: brindleaf
    type: screenshot
    path: 02-brindleaf-a-finished-page-at-the-mill.jpg
    altText: "A finished Brindleaf page: a little dragon chasing hens past a stone mill under a blossoming tree while villagers laugh at the gate, with its 2 lines of story beneath and a Page 10 button."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
  - id: brindleaf-shot-book-two-on-the-shelf
    productId: brindleaf
    type: screenshot
    path: 03-brindleaf-book-two-on-the-shelf.jpg
    altText: "The Brindleaf home screen: Book Two’s cover, an orange-sailed boat at sea, on a shelf between the other books, 18 of 100 pages read, above a Play button and Today’s Leaf, Records, Tables and Settings."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
  - id: brindleaf-shot-bonfire-night-in-play
    productId: brindleaf
    type: screenshot
    path: 04-brindleaf-bonfire-night-in-play.jpg
    altText: "A Brindleaf page in play on Bonfire Night: fireworks over a burning beach at the top, the cards below still shuffled and some face down, with the start of its story beneath."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
  - id: brindleaf-shot-todays-leaf
    productId: brindleaf
    type: screenshot
    path: 05-brindleaf-todays-leaf.jpg
    altText: "Brindleaf’s Today’s Leaf: a calendar leaf for Thursday 17 December holding the week’s picture in 6 parts, 4 of them finished, a 12-day streak and a Play today button."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
  - id: brindleaf-shot-under-the-boat
    productId: brindleaf
    type: screenshot
    path: 06-brindleaf-under-the-boat.jpg
    altText: "A finished Brindleaf page: a girl falling from a tipped boat into deep green water past a pale eel, with “It only wanted a closer look, but the boat tipped.” beneath."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
  - id: brindleaf-shot-a-storm-page
    productId: brindleaf
    type: screenshot
    path: 07-brindleaf-a-storm-page.jpg
    altText: "A finished Brindleaf page in a storm: lightning across the water behind a small boat and an island tower, with “Lightning walked across the water on long white legs.” beneath."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
  - id: brindleaf-shot-the-whale-in-play
    productId: brindleaf
    type: screenshot
    path: 08-brindleaf-the-whale-in-play.jpg
    altText: "A Brindleaf page in play: a whale bursting from the sea under the moon at the top, most of the cards below still shuffled, and the moves counter at 24 of 42."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
  - id: brindleaf-shot-the-dragon-at-larks-weir
    productId: brindleaf
    type: screenshot
    path: 09-brindleaf-the-dragon-at-larks-weir.jpg
    altText: "A finished Brindleaf page: a great golden dragon and a small one beside a mill at sunset in apple-blossom time, a miller running out with flour flying from his apron."
    dimensions: { width: 1320, height: 2933 }
    licenseOrOwnership: owned
features:
  - Three illustrated books of 100 pages, each page a picture and 2 short sentences of its story
  - Cards that belong side by side join, and move as one from then on
  - Many pages add a twist — a locked card, an anchored one, a folded card, or a ring of 4 that turns together
  - In Book One the weather plays too, with rain, frost, night and wind
  - Today's Leaf, a daily puzzle that builds the week's picture 1 part a day, whole on Sunday
  - Harder challenges, 10 bonus boards for each finished book, and free play at 4 sizes
seo:
  title: Brindleaf — a story puzzle game played with cards
  description: Each picture is dealt as shuffled cards, some face down. Slide and flip them back together, and its page of the story is written in. A MetKap Studio game.
---

As each picture comes together, its page of the story is written in beneath
it, word by word, and the last word lands with the last card. Every page you
finish joins your book, to read again whenever you like.

The books follow a dragon's egg in a mill wheel, an island gone overnight, and
a city with no stars.

---
id: brindleaf
name: Brindleaf
slug: brindleaf
type: game
# Live on Google Play since 2026-12-18, as version 1.1.0 (1001000). Read from
# the listing for com.metkapstudio.brindleaf on 2026-12-18 — 200 in the US,
# Turkey and the UK, proved first on Waypost Words (200) and an invented
# package (404): "Brindleaf Story Puzzles" by MetKap Studio, free, rated
# Everyone, "Updated on Dec 18, 2026" on its first release. Its website field
# is https://metkapstudio.com/apps/ and its policy /privacy/brindleaf/.
# Under the icon and in the game it is Brindleaf, as Sole Focus is here and on
# its listing; the listing adds "Story Puzzles".
status: released
summary: A story puzzle game for Android phones and tablets. Each picture is dealt as shuffled cards, some face down. Slide and flip them back together, and that page of the story is written in.
# The home page's 3 blocks, from the game's own Google Play listing
# (store-assets/listings/listings-google-play-2026-12-18-1316-cards-play-back/
# full-description.txt, game commit 3a5ad1e4): its opening, its three books and
# Today's Leaf, said in the site's voice.
homeStatements:
  - title: Slide it. Flip it. Read it.
    text: Every page deals its picture as shuffled cards. Put them back together and the page's words are written in beneath it, the last with the final card.
  - title: Three books, 300 pages
    text: In one a dragon's egg jams a mill wheel, in one an island is gone by morning, and in one a city shines so bright a girl has never seen a star.
  - title: A leaf a day
    text: Today's Leaf deals one part of the week's picture each day, and on Sunday the whole picture comes together.
# Android only: AGENTS.md in the game, "Ships first: Android, on Google Play",
# and its README no longer promises iPhone or iPad (game commit 573c9f2f).
platforms: [android]
storeLinks:
  - store: google-play
    url: https://play.google.com/store/apps/details?id=com.metkapstudio.brindleaf
    status: available
# Free, from the listing. Like the other products' pages, this one makes no
# claim about advertising or in-app purchases in either direction.
price: "0"
# minSdkVersion 24 in the game's android/variables.gradle, read 2026-12-18.
requirements: Android 7 or later
releaseDate: 2026-12-18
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
# The game's own Google Play phone set: store-assets/screenshots/Android/Phone/
# 1–8 in the game, committed in 1df2ebb5 with the storm page set aside, in the
# listing's order, converted to JPEG at 1320 wide.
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
  - Many pages add a twist — a locked card, an anchored one, a folded card, or a ring of 4 cards that turns together
  - In Book One the weather plays too, with rain, frost, night and wind
  - Today's Leaf, a daily puzzle that builds the week's picture 1 part a day, whole on Sunday
  - Harder challenges, 10 bonus boards for each finished book, and free play on 4 board sizes
seo:
  title: Brindleaf — a story puzzle game played with cards
  description: Each picture is dealt as shuffled cards, some face down. Slide and flip them back together, and its page of the story is written in. A MetKap Studio game.
---

The last word of each page lands with its last card, and every page you finish
joins your book, to read again whenever you like.

The books follow a dragon's egg in a mill wheel, an island gone overnight, and
a city with no stars.

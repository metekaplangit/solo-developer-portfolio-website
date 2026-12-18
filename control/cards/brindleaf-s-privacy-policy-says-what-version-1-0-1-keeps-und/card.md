# Brindleaf's privacy policy says what version 1.0.1 keeps, under its store name

bump: patch
screen: @privacy-brindleaf

Plan 0023, card C, from web-project. The policy at `/privacy/brindleaf/` was read
from the game at v0.240.1 on 2026-12-13. Read again at `3a5ad1e4` (v1.0.1), the
game now also keeps on the phone its first day of play, how many pages were
finished since the last full-screen ad, the day a streak video was offered, and
up to 40 error notes (time, version, where, 1 line, the 5 screens before) that a
player can copy from Help and support into a message. Nothing new leaves the
phone: no new kit, network address or permission; the foreground-service
permission the ads kit added was removed from the build.

The policy now says all of that, names the game as Google Play lists it
("Brindleaf Story Puzzles") and names version 1.0.1 in its scope, as Google's
User Data policy asks it to name the app or the listing's entity (read
2026-12-18). Every other policy is untouched. The dist test that holds what
Google Play asks for now also pins the store name, the version, the error notes
and the first day of play; it was seen red on the old policy and green on this
one. Published only after the owner's yes, as web-project requires of a changed
policy.

# Ad networks can check that MetKap Studio sells its games' ad space

bump: patch
unrendered: a text file ad networks read, and build tools; no built page changed in anything a visitor sees
unproven: AdMob's own crawl, which needs a game that names this site in its store listing

Plan 0022, card A. The studio's next game shows Google's ads, and an ad network
checks who may sell a game's ad space by reading `app-ads.txt` at the root of
the website its store listing names. The address answered 404. It now holds
Google's 1 line for the studio's own AdMob account, read from the game's
`money/android.json`, in the shape Google's developer page gives
(developers.google.com/admob/android/next-gen/app-ads, 2026-12-13). The test in
the built-output suite reads every record, refuses a broken one and Google's
sample account, and was seen red before the file existed.

`npm run headless` was already red before this card for a reason of its own: 4
new security advisories, in Astro and in `css-what`, which Astro reaches through
`svgo` and `css-select`. No card could close until that was settled. Astro went
from 7.4.2 to 7.5.1, the release without its own 2. `svgo` 4.1.0 still asks for
the old `css-select` and `css-what`, so `overrides` in `package.json` takes the
fixed ones, 7.0.0 and 8.1.0. Drop those 2 lines once `svgo` asks for them
itself. All 14 built HTML files were compared before and after: the stylesheet is the
same file, and only 2 hidden things changed, the version number in the
`generator` tag and 1 entry the new Astro leaves out of the security policy, the
hash of an empty script. `npm run headless` exit 0, 0
vulnerabilities.

# A Brindleaf player can read how version 1.1.0 checks their age before a purchase

bump: patch
screen: @privacy-brindleaf
unproven: whether Google Play's reviewers read the new paragraphs as enough for its User Data policy

Brindleaf v1.1.0 added Google Play's age check for Texas's App Store Accountability Act, and publish-project 0004 in the game found the privacy page silent on it and missing the wake lock permission. The page now covers v1.1.0. The scope line says "from version 1.1.0". Two new paragraphs under what the game does explain the age check: it runs only where a law makes Google Play share a player's age, Google Play does the check, the game gets an age range and, for a supervised account, the parent's word on its latest changes, and it uses that only to hold or allow a purchase. The answer is read on the phone, sent nowhere, not saved, and Play's install ID is never read. "How we use it" gains one line for that purchase check. Nothing was added to "What we collect", because the studio collects none of it.

Every claim was read from the game at tag v1.1.0 (8e399906): AgeCheckPlugin.java asks Play Age Signals only when Play reports mandatory sharing, src/core/ageGate.ts decides whether a purchase may go ahead, and src/platform/playAge.ts holds the answer for one run. The permissions list gains "Wake lock". The release merger report shows it comes from androidx.work 2.7.0, and the pom of Google's ads kit 1.7.0 shows that kit brings it in. So the page says "added by Google's ads", not Google Play's library as first assumed. The Updated date was already 2026-12-18, today.

The built-output test for this page now also asks for "version 1.1.0", "Play Age Signals", "age range", "install ID" and "Wake lock". It went red against the old build first. The age text started as one paragraph of 10 phone lines, twice the page's usual length, so it was split in two before the after pictures were taken. Google's claim that its age library collects no data was left off the page, because this card did not read Google's own page for it.

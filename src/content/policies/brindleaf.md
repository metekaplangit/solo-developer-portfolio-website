---
productId: brindleaf
title: Brindleaf Privacy Policy
lastUpdated: 2026-12-18
# Every line below was read on 2026-12-18 from the game's source at 3a5ad1e4,
# v1.0.1 (package com.metkapstudio.brindleaf, "Brindleaf Story Puzzles" on
# Google Play), or from Google's own page for the kit named. First written from
# v0.240.1 on 2026-12-13 (plan 0022); plan 0023 added what the game has kept on
# the phone since: adBreak.ts and save.ts (first day, pages since the last
# full-screen ad), the streak video's offer (daily), and errorKeep.ts.
# Revise it before any release that changes what the game does with data.
#
# What Google's ads kit 1.7.0 collects and shares by itself, and why:
# developers.google.com/admob/android/next-gen/privacy/play-data-disclosure.
# The game turns the kit's coarse location off and asks for ads rated G
# (AdsPlugin.java), and starts the kit only with the first ad it asks for, after
# Google's privacy check has answered (ads.ts, PrivacyPlugin.java).
dataCollected:
  - "Your phone's internet address, which can show roughly where you are (Google, for ads)"
  - "Your advertising ID, and other identifiers for your device or the app (Google, for ads)"
  - "What you do with the game and its ads, such as opening the game, tapping an ad or watching a video (Google, for ads)"
  - "How the game runs on your phone, such as its launch time and battery use (Google, for ads)"
  - "Your order, if you buy something. We see its number, what was bought, the price and the taxes. Google Play handles your card and payment details"
  - "Crash reports, if you chose to share usage and diagnostics with Google"
  - "Your email address and your message, if you write to us, with any error notes you choose to paste in"
dataUse:
  - Showing ads, measuring them, and stopping ad fraud. Ads can be based on your interests where you've allowed it or the law doesn't require asking
  - Opening what you bought, and giving it back after a reinstall or on a new phone
  - Answering you when you write to us
  - Finding and fixing crashes and errors
# Empty on purpose: the studio never states what a product lacks (STUDIO.md).
dataNotCollected: []
# The 2 anonymising periods: policies.google.com/technologies/ads, read
# 2026-12-13. Crash reports reach a developer only from people who share usage
# and diagnostics: support.google.com/googleplay/android-developer/answer/9859174.
thirdPartyServices:
  - "Google AdMob shows the ads. Google, and the ad companies it works with, receive the ad data listed above. Google removes part of the internet address from its ad records after 9 months, and cookie information after 18 months"
  - "Google Play sells Book Three and No ads, and keeps your order in your Google account. It also handles ratings and reviews"
  - "Google Play also passes us the crash reports"
# save.ts (SaveData), saveStore.ts, adBreak.ts, errorKeep.ts and
# errorRecord.ts (at most 40 notes, each 1 line with the 5 screens before it),
# backup_rules.xml, data_extraction_rules.xml.
storedLocally:
  - Your progress — pages, ribbons, pictures, your daily streak, the day a video was offered to keep it, and puzzles you haven't finished
  - Settings — sound effects, music, vibration, motion and the table you picked
  - What you've bought, your first day of play, and how many pages you've finished since the last full-screen ad, and when it played
  - Error notes — when something went wrong, in which version and on which screens, so you can copy them from Help and support into a message to us
  - Your choice about ads, kept by Google's privacy tool
# The release build's own permissions, from its merged manifest, each with the
# kit that adds it.
permissions:
  - "Internet and network state — used by Google's ads and Google Play purchases"
  - "Advertising ID — lets Google's ads recognise your device. You can delete or reset it in Android's settings"
  - "Basic phone state, such as the type of mobile network — added by Google's ads"
  - "Vibration — the small taps you feel as you play. You can turn them off in Settings"
retention: "Reset progress, in the game's Settings, erases your progress. Deleting the game removes everything above from the phone. A copy in an Android backup follows that backup's own settings, and can come back if you reinstall the game. We keep a message you send us only as long as we need it to help you, and delete it sooner if you ask at support@metkapstudio.com."
hasAccounts: false
contact: support@metkapstudio.com
effectiveScope: Brindleaf, the game by MetKap Studio called Brindleaf Story Puzzles on Google Play, from version 1.0.1, for Android phones and tablets.
reviewStatus: reviewed
sections:
  storedLabel: "Kept on your phone, and in its Android backup if you have backups on:"
  sharing: "Google handles this data under its own privacy policy, linked at the top of this page, and may handle it outside your country."
  protection: "Google's ads send their data over an encrypted connection. Your progress and settings stay on your phone and in its own Android backup, and MetKap Studio holds no copy of them. No way of sending or keeping data is ever completely secure."
  # General audience, not child-directed: the game's own standing answer for
  # Google Play's target audience, 13 and over (monetize-project 0005).
  children: "Brindleaf is made for a general audience, and it isn't directed at children. If you believe a child has sent us personal data, write to us and we'll delete it."
  rights: "For ads, the controls are on your phone. Delete or reset your advertising ID in Android's settings, and where the law gives you a choice about ads, change it any time under Privacy choices in the game's Settings. You can also ask us to show, correct, delete or send you the personal data we hold, or object to how it's used. If you aren't happy with our answer, you can complain to your country's data protection authority. To ask us, email "
  changes: "This policy describes Brindleaf on Android, from Google Play. We revise it before any release that changes what the game does with data, and the Updated date at the top always shows the current version."
---

Brindleaf, called Brindleaf Story Puzzles on Google Play, is a story puzzle
game by MetKap Studio. Your progress stays on your phone and in its own
Android backup. The game shows ads from Google, and sells 2
extras through Google Play.

Ads come in 2 kinds: a full-screen ad between some pages, and a short video you
can choose to watch for a reward. Buying No ads removes the full-screen ones.
Before the first ad, the game checks with Google whether the law where you are
gives you a choice about ads. If it does, you're asked first.

Google explains [how it uses data from apps that show its ads](https://policies.google.com/technologies/partner-sites),
and its [privacy policy](https://policies.google.com/privacy) covers the rest.

Save picture puts a picture in your phone's photos, and sharing opens your
phone's own share menu. Both happen only when you press the button, and you
choose where a shared one goes. The game also reads your phone's tilt to move a
light across the screen, and that reading never leaves the phone.

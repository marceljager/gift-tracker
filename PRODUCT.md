# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript + Tailwind + shadcn/ui, animated with Animate UI (`@animate-ui/react`, Motion). Static single-page app, no server; installable to the home screen and usable offline.

## Users

One person (the owner) planning their own Christmas shopping, on an iPhone or an iPhone Duo, one-handed, in short visits: on the couch, in a shop, on the tram. The job: know who still has no gift, what is still to buy, what has arrived, and how much it all costs.

## Product Purpose

A personal Christmas gift tracker. Keep a list of recipients (people or pets), the gifts planned for each, and the step each gift is in: idea, bought, received. Success is opening it and seeing at a glance what is left to do and how many days are left.

## Operating Context

Phone first. The same mobile layout works on desktop with wider grids. The iPhone Duo, run from the home screen, gets its own layout: the nav stands upright on the right, open or folded.

## Features

### Home (the list)

- With nobody on the list: the days left, "Who Are You Buying For This Year?", one Add A Recipient action and an English/Czech switch.
- Otherwise the Still To Buy card comes first: the number of ideas left to buy, how many recipients they are for, and a bar split into home / on the way / to buy. The countdown sits beside or below it. Both show once there is at least one gift.
- Recipients are grouped: **Needs An Idea** (no gifts yet; each tile has a + to add one), **Still To Buy For** (has gifts, not marked done), **All done** (marked done by hand). Each heading shows a count. Needs An Idea and All done show only when they have someone.
- Each tile shows the photo or drawn face, the name, and counts of gifts (bought or received) and ideas. A done tile gets a pile of drawn presents, one per gift, up to six.
- The list never shows prices.

### Recipients

- Add (from the + in the nav): name, then a look (a photo or one of the drawn faces, people and pets), then an optional first idea. The flow ends on an "on your list" screen with Someone Else.
- Photo: any image file, cropped to a square in a crop step (drag to move, pinch or slider to zoom). It is saved as a JPEG of at most 960px. A file that can't be read shows an error.
- Without a photo or a chosen face, the face is picked from the recipient's id.
- Rename in place by tapping the name on their page, or via Edit in the page menu (name and look).
- Mark as done / Not done: from the page menu or at the bottom of the Sorted card. Done is never set automatically from gift steps.
- Remove: asks first and says how many gifts go with them. Their gifts are deleted too.

### Recipient page (`#/p/<id>`)

- A full-width hero with the photo or face and the name. On scroll it shrinks into a floating pill that holds back, the name and the menu (Edit, Mark as done, Remove).
- **Ideas To Buy**: every gift still at the idea step as a tag showing name, price, shop or link, note, and a Bought it (or Made it) button. A + adds an idea. With no gifts at all it shows an invitation to add the first idea.
- **Sorted**: shown once something is bought. One pip per gift, the bought and received gifts with a step tracker each, and Mark as done. With every gift home it reads All Home.
- Spent against planned last, when prices are on.
- The page fits the screen, or scrolls far enough for the hero to collapse fully.

### Gifts

- Add (from a recipient, or the + → A Gift → pick who it is for): name, then optional details, then "got it yet?" (still an idea / bought / received). The flow ends on an "added" screen with Another Idea to start over.
- Details: where it comes from (a link, a place, or handmade), a price in Kč, and a note.
- Price input accepts spaces and a decimal comma (`1 290,50`); a negative or non-number price is an error. Only http(s) links are kept; anything else is an error.
- A handmade gift takes the same steps, but "Bought" reads "Crafted", and it never appears among deliveries.
- Edit opens one form with every field, the step picker and Delete.
- Steps: idea → bought → received. An idea has a one-tap Bought it button. Any gift's step tracker opens a menu of all three steps, so a gift can go back as easily as forward.

### Shopping (`#/packages`)

- **To buy**: every idea across everyone, grouped by shop (by the place name), then Online (has a link), then Anywhere, then Still to make (handmade). Each row shows who it is for and the price.
- Ticking a row asks "Bought here" (it goes straight to received) or "Ordered" (it moves to deliveries). Ticking a handmade gift marks it crafted at once.
- **On the way**: bought, not handmade, not yet received. Each row has an optional parcel note (tracking code, pickup place) and one tap for "it's home".
- The tab's badge counts ideas still to buy, not counting handmade ones.
- With nothing to buy and nothing on the way it shows the All Home block; with no gifts at all, Nothing To Buy Yet.

### Stats (`#/stats`)

- Progress: how many gifts sit at each step.
- Every recipient with one pip per gift, least done first, then by name. A row opens their page.
- Spent against planned, when prices are on.

### Settings (`#/settings`)

- Language: English or Czech. The first visit picks Czech if the browser language is Czech.
- Theme: Berry, Night or Christmas (the default). Snow falls only in Christmas, and never with reduced motion.
- Prices: Show or Hide. Hide removes every price field and spending view without deleting stored prices.
- Count down to: any date. Empty means Christmas Eve (24 December) of the current year. The countdown disappears once the date has passed. It shows the days left and an advent strip of the last 24 days.
- Every change applies at once.

### Storage, install and offline

- Everything stays on the device: the list in localStorage, photos in IndexedDB, settings in localStorage. No account, no sync and no export. Clearing the browser data deletes the list.
- Installable as a home-screen app (manifest, icons). A service worker serves the app offline and picks up a new deploy on the next online visit.
- Navigation uses hash routes, so the phone's back gesture moves between screens. Tabs replace each other in history, so back leads out of them.

## Product Principles

1. One glance answers "who is still missing a gift".
2. Moving a gift to its next step is one tap and feels good.
3. Adding an idea takes seconds; everything except the name is optional.
4. Money is always available but never nags, and it can be hidden entirely.

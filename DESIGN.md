# Halftone: printed poster, drawn by hand

## Overview

A light, emphatic app style: heavy compact headlines, a flat canvas, rounded cream panels, and colour in concentrated blocks (a violet card, a raspberry action). Hand-drawn doodles with a slight wobble supply the warmth and the season. It is a phone app first: one column, thumb-sized controls, a floating tab bar, and screens that push sideways like native ones.

### Essentials

- Headlines are compact ultrabold display (Barlow Condensed 800) with normal tracking; everything else is DM Sans at 500.
- The canvas stays flat. Text sits on cream panels or straight on the canvas. Colour comes in blocks: the violet Still To Buy and Sorted cards, raspberry actions.
- Actions are full capsules. The primary one is filled in the action colour and grows and glows on hover (`pop`); the secondary one is a dotted outline.
- Every icon and illustration is a hand-drawn doodle, wobbled by one SVG filter (`rough`). No icon font, no photos except the user's own.
- Every corner is a squircle, and nested corners stay concentric.
- Motion is a requirement: screens slide, rows glide between groups, numbers roll. All of it stops under reduced motion.

## Themes and colours

Three themes, picked in Settings and set as `data-theme` on `<html>`. Components use only the tokens below (`bg-panel`, `text-ink`, …). The theme decides their values. `--color-orange` is the action colour in every theme, whatever its hue.

| Token | Berry (`:root`) | Night | Christmas (default) | Role |
| --- | --- | --- | --- | --- |
| `ink` | `#070607` | `#ecebe7` | `#161a17` | Text, lines, inverted fills |
| `canvas` | `#e2e2df` | `#121113` | `#ffffff` | Page ground; also `theme-color` for the browser chrome |
| `panel` | `#f7f6f3` | `#1f1d21` | `#ffffff` | Cards, drawers, menus |
| `paper` | `#f7f6f2` | `#121113` | `#ffffff` | Text on colour blocks |
| `orange` | `#ff385c` raspberry | `#ff385c` | `#226f54` holly | Actions, the +, badges, today's advent day |
| `violet` | `#524ae9` | `#524ae9` | `#da2c38` red | The hero colour blocks, focus ring |
| `gold` | `#ff385c` | `#ff385c` | `#87c38f` mint | Accents in drawings |
| `highlight` | = orange | = orange | `#da2c38` | Warm accent in doodles and the welcome line |
| `past` | ink at 80% | ink at 80% | `#164a38` | Passed days on the advent strip |
| `muted-foreground` | `#55524f` | `#a19d98` | `#5b5f59` | Secondary text |
| `destructive` | `#c23a00` | `#ff7a4d` | `#a3161f` | Errors |

- **Night** swaps the light and dark roles, so `bg-ink text-paper` still inverts. Colour blocks (`bg-orange`, `bg-violet`) and anything marked `.keep-tone` keep Berry's dark-ink / light-paper pair. Ink lines are drawn at 38% (dotted, `border-ink`) or 22% (`border-ink/40`) so they don't glare.
- **Christmas** puts white cards on a white canvas, so `.card-edge` gives them a 1.5px dashed edge in `--line` (ink at 22%). Every dotted or ink border takes that same light grey. Seasonal drawings switch too: a tree instead of a potted plant, a snowflake instead of a heart, and a light snowfall behind everything.
- Fixed colours outside the tokens: the theme swatches in Settings and the six festive colours of the presents around a done person.
- Selection is the action colour with paper text; the caret is the action colour.

## Typography

- **Display**: `font-display` = "PP Neue Corp Compact", falling back to **Barlow Condensed 800** (self-hosted via Fontsource, the face that actually renders). Features `ss06`, `ss10`; normal tracking; balanced wrapping. Apply with the `display` utility plus a size.
- **Body**: **DM Sans Variable** at 500, line height 1.55.

| Utility / class | Size | Line height | Use |
| --- | --- | --- | --- |
| `display section-heading` | clamp(2.5rem → 5rem) | 1.1 | Tab page titles (Stats, Shopping, Settings) |
| `display status-type` | clamp(2.25rem → 3.75rem) | 0.94 | The name in a person's hero |
| `display compact-heading` | clamp(2rem → 2.5rem) | 1 | Section headings (Needs An Idea, Ideas To Buy, Sorted) |
| `display stat-number` | clamp(2rem → 3rem) | 1 | Stat figures |
| `display text-[5.5rem]` / `md:text-[7rem]` | 88 / 112px | 1 | Gifts-left number on the Still To Buy card |
| `display text-[3rem]` | 48px | 1 | Days on the countdown |
| `display text-[2rem]` | 32px | 0.95 | Questions in the add flows, dialog titles |
| `display text-[1.5rem]` | 24px | 1 | Names on list tiles |
| `body-lead` | 18px | 1.5 | Lead lines in empty states |
| body | 16px | 1.55 | Everything else; `text-sm` for secondary lines |

- Headings `h1`–`h4` and drawer titles use `text-wrap: balance`, so a long Czech title never leaves one word alone.
- Numbers that change use `tabular-nums`. A big number and its one-line label are both trimmed to the cap height (`text-box: trim-both cap alphabetic`), so the label sits on the number's baseline.
- Section headings carry a doodle icon at 0.8em before the word and a hand-drawn `Squiggle` underline on list groups.

## Layout

### Containers

- Page column (`wrap` in `App.tsx`): full width up to 1440px, 16px side padding on a phone (or the safe-area inset if larger), 56px from `md`. Content inside is capped at 1328px.
- Pages start under the status bar: top padding is `max(0.75rem, safe-area-inset-top)`, plus 1.5rem on tab pages. The bottom keeps `6rem + safe-area-inset-bottom` clear for the tab bar.
- Gaps: 12px between cards on a phone, 16px from `md`. Sections on the list are 40px apart.

### Per device

- **Phone**: one column. People tiles two per row. The Still To Buy card and countdown stack. The person page's ideas panel sits above the Sorted card.
- **Tablet (`md`, 768px)**: people tiles four per row. The overview is a three-column grid. Ideas and Sorted sit side by side. Shopping's deliveries move beside the to-buy list.
- **Desktop (`lg`)**: people tiles six per row. Otherwise the same as tablet: it is the phone layout given more width, not a different app.
- **iPhone Duo, run from the home screen** (`duo`, `duo-open`, `duo-closed` variants: standalone, 600–760pt tall, 867–951pt or 380–466pt wide): the tab bar stands upright in the bottom-right corner under the status column, 16pt from the edge. Content keeps 96px clear on the right, and the person hero's controls stay clear of the column.

## Corners

- Every corner is a squircle (`corner-shape: squircle`, set globally). `rounded-full` stays a true circle except on buttons, links and labels. Browsers without `corner-shape` fall back to plain rounding.
- Radii in use: capsules 800px; the tab bar, menus and the collapsed hero pill 32px; large panels 32px on a phone, 40px from `md`; drawers 40px at the top; the Still To Buy card and countdown 28px; list tiles and the money strip 24px; avatar thumbnails 14–20px; advent days 4px.
- Nested corners are concentric: outer = inner + padding. A menu with 8px padding around 24px items is 32px.

## Surfaces

| Surface | Look | Used for |
| --- | --- | --- |
| Canvas | Flat `canvas`, no texture | Page ground; empty states and the Welcome screen sit straight on it |
| Cream panel | `bg-panel card-edge`, no shadow | Countdown, money strip, ideas panel, settings sections, people tiles without a photo |
| Violet block | `bg-violet text-paper`, a large doodle floating behind the content | Still To Buy card, the Sorted card, All Home |
| Glass | `bg-panel/60`, `backdrop-blur-xl`, a tight shadow, a 1px ink/10 ring | The tab bar, the collapsed person hero |
| Drawer | `bg-panel`, 40px top corners, inset 8px from the sides, max 576px wide, up to 95dvh | Every add/edit flow |
| Menu | `bg-panel`, 32px, 8px padding, soft 40px shadow | The person menu, step menus |

Only floating things have shadows: the tab bar, menus, the collapsed hero and the hover glow of `pop`.

## Components

### Tab bar

A floating glass capsule 10px in from the screen edges (max 384px wide, centred, above the home-indicator safe area). Five 48px-tall slots: Home, Stats, the raspberry +, Shopping, Settings. Each icon is 24px. The current one gets an ink/10 fill, the others ink at 55%. Shopping carries a small action-colour count badge. On a person page the bar slides down out of view; the hero's back button leads home. On the Duo it turns vertical.

### Buttons

- **Primary**: `capsule pop bg-orange text-paper`, 48px tall (56px for the flow actions), DM Sans 500, a doodle icon before the label.
- **Secondary**: `capsule dotted`, a 1.5px dotted outline in the text colour, a canvas fill on hover.
- **Selected option** (settings, language): `bg-ink text-paper` capsule; unselected options are dotted.
- **The +** (`PlusButton`): a raspberry rounded square with a doodle plus, the same `pop` hover; 48px in the tab bar, 44px on tiles.
- **Icon buttons**: 44px circles, an ink/8 hover, always with an `aria-label`.

### Person tile (list)

A square picture (the photo, or the drawn face centred on a cream panel) with 24px corners; the photo zooms 3% on hover. Under it: the name in 24px display, then the gift and idea counts with small doodle icons. Needs An Idea tiles carry a 44px + in the top-right corner. Done tiles get up to six bobbing presents in festive colours peeking over the picture's edges, plus a twinkling sparkle.

### Person hero

The tile grown to full width from the very top of the screen: square on a phone (up to 30rem), 24rem tall from `md`. The name sits centred near the bottom in `status-type`. A photo gets a dark fade at the top and bottom for legibility; a drawn face sits on the canvas. On scroll the whole hero shrinks into a 56px glass pill holding back, the name (scaled to 24px) and the menu. The photo fades and zooms 15%; a drawn face blurs up to 18px; text switches to ink once the photo has faded. Without a photo, a camera button on the name's line opens Edit and fades out on scroll.

### Ideas panel and gift tags

A cream panel headed Ideas To Buy, with a 48px + on the right. Inside, the ideas are tags in a grid: two per row on a phone, more as the panel widens (a container query). Each tag shows the name large, then only the details that exist (price, place or link host, note), and a Bought it / Made it capsule at the foot. A dotted rule separates the heading from the tags.

### Sorted card

The violet block beside or under the ideas: Sorted (or All Home), a done/total count, one 12px pip per gift (solid = home, half = on the way, ring = idea), the bought and received gifts in two small-caps sub-lists, each with a step tracker, and a full-width 56px Mark as done capsule at the foot. With everything home a large present drops in behind the content.

### Step controls

- **Bought it** capsule: on every idea, 44px, filled in the action colour, with a bag (or scissors for handmade) icon.
- **Mini tracker**: three dots on a line, filled up to the gift's step; the last is a 24px check circle once home. The whole tracker is one 44px button that opens a menu of all three steps, the current one filled in the action colour.
- **Step picker** (gift form): three 44px circles on a dotted line with the word under each. The current step is filled in the action colour, passed steps in ink, and steps ahead are dotted.
- Step icons: idea = bulb, bought = truck (scissors when handmade), received = box.

### Still To Buy card and countdown

- **Still To Buy**: the violet block on the home screen. A bag icon and label, the ideas-left number huge with "gifts for N recipients" beside it, then a 10px segmented bar (paper at 100 / 45 / 15% for home / on the way / to buy), each count written under its own segment. A present floats behind.
- **Countdown**: a cream card with the days in 48px display, "days until 24 December", a swaying tree, and a 24-cell advent strip: passed days filled in `past`, today in the action colour with a beating glow, the rest ink/12.

### Money strip

A quiet cream strip: piggy-bank icon, "N Kč spent", "N Kč to go of N Kč" muted on the right (wrapping under on a phone), and a 6px ink/45 meter of spent against planned. Shown only with prices on and something priced.

### Shopping rows

Dense rows split by dotted rules, grouped under small icon-and-count headers (a pin per shop, a globe for Online, a bag for Anywhere, scissors for Still to make). Each row: a tick box, the gift, who it is for and the price, and a link button when there is one. Ticking unfolds two thumb-sized answers under the line, Bought here and Ordered. Delivery rows add a foldable parcel note and a home button.

### Sheets and flows

Bottom drawers. Adding is a wizard: a back arrow on top, one question per screen in 32px display, a large doodle beside the question, and step dots below (current ink, passed ink/40, ahead ink/15). The drawer's height animates between screens. It ends on a celebration screen (the doodle or face with sparkles, a dotted "another" capsule and a primary Done). Inputs are tall dotted capsules; the edit form's gift name field is 64px with 20px text. Scrollable drawer content fades at the edge that still has more (`scroll-fade`).

### Empty states

A 64px doodle, a medium-weight title and a muted line, centred in the space between the title and the tab bar. The Welcome screen does the same at full scale: a floating present, the days left in the highlight colour, the question in display, one primary action and a small language switch.

### Remove dialog

A centred alert on a cream panel with 32px corners: display title, the number of gifts that go too, a dotted Keep and a filled ink Remove.

## Drawings and icons

- Every icon and drawing lives in `src/components/naive.tsx`: stroked paths with a slightly misregistered flat fill. `RoughFilters` is mounted once, and `rough` (big drawings) and `rough-sm` (icons) borrow its wobble.
- Icons are drawn on a 24px grid at a 1.75 stroke and shown at 16–24px. Large drawings are 64–160px and often tilted (−6° or 12°).
- Drawn faces: several hair styles, a beanie and pets (two dogs, two cats). Picked from the recipient's id until one is chosen.
- Doodles on colour blocks draw in `paper`; a present on violet takes the action colour as its highlight.

## Motion

- **Screens**: the list, a person page and the tabs share one grid cell and push sideways. A deeper screen slides in from the right, the list and a shallower one from the left. The spring is 300 stiffness / 26 damping, slightly underdamped. Each screen keeps its scroll position; the first load doesn't slide.
- **Tab bar**: slides 160% down on a person page (spring 420 / 38).
- **Lists**: rows enter with a fade and 8px rise, leave with a fade and 0.96 scale, and reflow on Animate UI's `spring.reflow`. People and gifts keep one `layoutId`, so they glide between groups and from the shopping list into deliveries.
- **Numbers**: `SlidingNumber` rolls the gifts-left count and the countdown. The countdown counts down from 24 to today in 0.6s. Advent days pop in one by one (25ms apart); the bar segments draw in from the left (120ms apart).
- **Press**: `pop` grows actions to 1.04 with an action-colour glow on hover and squishes to 0.95 on press. Step buttons scale on tap with `spring.press`; tracker dots pop from 0.4 as they fill.
- **Ambient loops**: presents float (5s), sparkles twinkle (2.6s), the tree sways (4.5s), today's advent day beats (2.2s), and snow falls in Christmas.
- **Colour changes** take 0.1s (`cubic-bezier(0.44, 0, 0.56, 1)`); step capsules change fill over 0.2s.
- **Reduced motion**: `ReducedMotionConfig` wraps the app, every CSS loop has `motion-reduce:animate-none`, `pop` stops scaling, snow is hidden, and counters jump to their value.

## Writing

- Headings and actions are in Title Case in English ("Who Are You Buying For This Year?", "Needs An Idea", "Add A Recipient"); body lines are sentence case. Czech uses its own sentence case throughout.
- Short and warm, never nagging: "Nothing left to buy. Go wrap something."
- Recipient, not person: the list includes pets.
- Money is in Kč with spaces between thousands (`cs-CZ` format) and no decimals shown.

## Do's and Don'ts

### Do

- Use tokens, so all three themes work; check every change in Berry, Night and Christmas.
- Keep one coloured block per screen area, with paper text on it.
- Draw new icons as doodles in `naive.tsx`.
- Keep touch targets at 44px or more, and actions within thumb reach above the tab bar.
- Respect the safe areas on every edge.

### Don't

- Don't add shadows to cards; separation comes from fill, the dashed Christmas edge and the 12–16px gaps.
- Don't change an action's colour on hover (black vanished on the Night canvas); `pop` grows and glows instead.
- Don't use mildly rounded rectangles for actions: they are full capsules.
- Don't show prices on the list tiles, or anywhere at all with prices hidden.
- Don't put violet text on raspberry, or any coloured text on a colour block.

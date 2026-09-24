---
name: Entropy Outdoor Community
description: The community's register of members and the tours they did together.
colors:
  summit-navy: "#051a36"
  night-ridge: "#0e2440"
  logbook-ivory: "#fdfaf4"
  trail-sand: "#f6e2c0"
  sun-yellow: "#fbc558"
  ferrata-coral: "#fb4746"
  glacier-teal: "#3dbcb8"
  deep-teal: "#008288"
  teal-ink: "#006a6f"
  pine-forest: "#0d784d"
  page-white: "#ffffff"
  parchment: "#f4eee4"
  slate-ink: "#495766"
  birch-line: "#e5ddd0"
typography:
  display:
    fontFamily: "Archivo Black, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 1.8vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.2
  headline:
    fontFamily: "Archivo Black, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.2
  figure:
    fontFamily: "Archivo Black, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.1
    fontFeature: "tnum"
  title:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.005em"
  body:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "cv05"
  small:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.06em"
rounded:
  sm: "3px"
  md: "6px"
  full: "50%"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.25rem"
  xl: "2rem"
components:
  button-accent:
    backgroundColor: "{colors.sun-yellow}"
    textColor: "{colors.summit-navy}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.4rem"
  button-accent-hover:
    backgroundColor: "#f5b43c"
  button-primary:
    backgroundColor: "{colors.summit-navy}"
    textColor: "{colors.logbook-ivory}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.4rem"
  button-primary-hover:
    backgroundColor: "{colors.night-ridge}"
  input:
    backgroundColor: "{colors.page-white}"
    textColor: "{colors.summit-navy}"
    rounded: "{rounded.md}"
    padding: "0.55rem 0.85rem"
    height: "2.6rem"
  chip:
    backgroundColor: "{colors.page-white}"
    textColor: "{colors.summit-navy}"
    rounded: "{rounded.sm}"
    padding: "0.45rem 0.9rem"
  chip-active:
    backgroundColor: "{colors.summit-navy}"
    textColor: "{colors.logbook-ivory}"
  card:
    backgroundColor: "{colors.page-white}"
    rounded: "{rounded.md}"
    padding: "1.25rem"
  nav-item-active:
    textColor: "{colors.sun-yellow}"
    rounded: "{rounded.sm}"
    padding: "0.6rem 0.85rem"
---

# Design System: Entropy Outdoor Community

## Overview

**Creative North Star: "The Summit Logbook"**

The app is the community's logbook: navy covers, warm ivory pages, and entries that are exact, legible and permanent. Every screen is a page in that book. A member's profile is their chapter, a tour is an entry with its date, route, grade and the people who signed it, and a guide's record is the countersignature. The system exists to make that record easy to read and hard to get wrong.

It is crisp and technical in how it is built, and warm in what it carries. Structure comes from thin birch-coloured rules, tight 3–6px corners and aligned numerals, like a well-ruled page or an instrument panel. Warmth comes from the brand the community already has: the Entropija badge (docs/images/entropy-logo.jpg), whose sun gold, glacier teal, pine green and coral the palette is sampled from, and the navy, ivory and heavy Archivo Black lettering of entropycommunity.com. Every surface is a flat colour; there are no gradients anywhere. Density is moderate. It suits people scanning a table of members, and it still reads well on a phone at a trailhead.

**Key Characteristics:**
- Navy structure (sidebar, primary actions) framing ivory working pages.
- Archivo Black for headings and key figures; Inter for everything you read or type.
- Thin 1px borders do the separating; soft floating shadows are not part of the system.
- Tight corners: 3px for small labels and controls, 6px for buttons, inputs and panels.
- Terrain colour-coding (via ferrata, hiking, canyoning, eMTB) as wayfinding.
- The real Entropija badge in the corner of every screen, and flat colour everywhere: no gradients.

## Colors

A mountain palette taken from the Entropija badge: deep navy and warm paper, sun gold as the community's signature warmth, and the badge's teal, green and coral as terrain hues. Text colours come from ink tokens that pass 4.5:1 on white, ivory and their own tint; raw hex values stay in the token block.

### Primary
- **Summit Navy** (`summit-navy`): the covers of the logbook. Sidebar, primary buttons, active filter chips, admin badges, and all body text on light surfaces.
- **Sun Gold** (`sun-yellow`): the badge's sun and wordmark bar. Accent buttons on navy, the active navigation item, the marker stroke under a highlighted word, and text selection. It may be used wherever warmth helps, but never as text colour on a light surface, where it fails contrast; on light surfaces it appears as a fill or a marker underline.

### Secondary
- **Teal Ink** (`teal-ink`): links and teal text (canyoning tag, New and Upcoming badges): 6.1:1 on ivory.
- **Deep Teal** (`deep-teal`): focus rings and form controls (`accent-color`); not used for text.
- **Night Ridge** (`night-ridge`): the step above navy, for primary-button hover.

### Tertiary (terrain hues)
Each tour type has its own colour, always used as a light tint behind darker text of the same hue:
- **Ferrata Coral** (`ferrata-coral`): via ferrata. Tint at 12%, text in a darkened coral (#b82219). Also the inactive-member badge.
- **Pine Forest** (`pine-forest`): hiking, and the active-member badge.
- **Glacier Teal** (`glacier-teal`) / Deep Teal: canyoning and the "upcoming" badge; text in Teal Ink.
- **Summit Navy** at 8%: eMTB.

### Neutral
- **Logbook Ivory** (`logbook-ivory`): the page background, and text on navy.
- **Page White** (`page-white`): cards, tables, inputs, i.e. the surfaces where entries are written.
- **Parchment** (`parchment`): table headers, the hover state of list rows, and member/participant badges.
- **Trail Sand** (`trail-sand`): default avatar backgrounds.
- **Slate Ink** (`slate-ink`): secondary text, captions and labels. It passes 4.5:1 on white and ivory.
- **Birch Line** (`birch-line`): every border and divider.

### Named Rules
**The Tinted Terrain Rule.** Terrain and status colours appear as a 10–18% tint with same-hue dark text, never as solid fills with white text. The four terrain hues must stay distinguishable from each other and from the status badges.

**The Paper and Cover Rule.** Navy is for structure (the covers); ivory and white are for content (the pages). Never set long-form content on navy. The sign-in screen is the rule made literal: an ivory page on a navy cover.

**The Flat Colour Rule.** No gradients: not on backgrounds, buttons, avatars or text. Emphasis comes from a solid fill, a tint, or a marker underline.

## Typography

**Display Font:** Archivo Black (with system-ui, sans-serif)
**Body Font:** Inter, variable with optical sizing (with system-ui, sans-serif)

**Character:** Archivo Black is the mountain-poster voice of the public site: heavy, upright, confident. Inter carries the record: neutral, very legible, with good numerals. The pairing is the public site's own (Archivo Black + Inter), so the app reads as the same organization. Both are self-hosted from the app's bundle (no requests to Google, for GDPR). Inter uses its optical-size axis and the `cv05` alternate (a lowercase l with a tail), so I, l and 1 differ in names like Ilić and in email addresses.

### Hierarchy
Seven roles and no in-between sizes.
- **Display** (Archivo Black 400, clamp(1.75rem, 1.2rem + 1.8vw, 2.25rem), 1.2, balanced): page titles and the sign-in motto.
- **Heading** (Archivo Black 400, 1.25rem, 1.2): card, section and season headers.
- **Figure** (Archivo Black 400, 1.75rem, 1.1, tabular numerals): the number in a stat tile.
- **Title** (Inter 600, 1.125rem, 1.3, -0.005em): a tour's title in a logbook entry.
- **Body** (Inter 400/600, 1rem, 1.5): table cells, lists, forms, buttons. Names and links are 600.
- **Small** (Inter 400–600, 0.875rem, 1.45): secondary text, meta lines, hints, chips, small buttons, notices.
- **Label** (Inter 600, 0.75rem, 1.3, +0.06em, uppercase): column headers, stat and fact labels, the sidebar subtitle. Tags and badges use the same size without uppercase (+0.01em).

### Named Rules
**The Aligned Figures Rule.** Every number that is compared with another number (counts, dates in tables, stat figures) uses tabular numerals and is right-aligned in numeric columns.

**The No In-Between Rule.** Only the seven role sizes exist. If a new element seems to need 0.8rem or 0.9rem, it belongs to Small or Body.

**The One Heavy Voice Rule.** Archivo Black is used only for titles, section headers and figures, never for body text, buttons or labels.

## Layout

An app shell: a fixed 260px navy sidebar on the left, and a fluid main column (padding 2rem top, clamp(1rem, 3vw, 2.5rem) sides) holding the pages. Pages stack in a steady rhythm: page header (title plus optional actions, 1.5rem below), then a toolbar of filters, then cards and tables separated by 1–1.25rem.

- **Stat rows** use `repeat(auto-fit, minmax(170px, 1fr))`, so they reflow from four across to one.
- **Two-column sections** (dashboard lists) split 1fr 1fr from 1000px up and stack below that.
- **At 860px and below**, the sidebar becomes a navy top bar with a menu toggle, and the nav and user block open under it.
- **Tables** scroll horizontally inside their card rather than squeezing columns; names and dates don't wrap.
- **Sign-in** is a flat navy page (the cover) with the Entropija badge and SR/EN switch in a top bar, a centred 440px ivory panel (the page) holding the motto and form, and the tagline at the bottom.

## Elevation & Depth

Flat by default. Depth comes from tone and lines: ivory page → white card → parchment header, separated by 1px Birch Line borders. There are no floating shadows in the current screens.

### Shadow Vocabulary
- **Overlay** (`box-shadow: 0 24px 48px -16px rgb(0 0 0 / 0.45)`): reserved for future dialogs and popovers.
- **Focus** (`box-shadow: 0 0 0 2px <page background>, 0 0 0 4px #008288`): the keyboard focus ring on every interactive element.

### Named Rules
**The Ruled Page Rule.** Separation is a 1px Birch Line, not a shadow. If two surfaces need to be told apart, change the tone or draw the line.

## Shapes

Tight, engineered corners. 3px (`rounded.sm`) for small things: tags, badges, filter chips, nav items. 6px (`rounded.md`) for things you press or type into and for panels: buttons, inputs, cards, tables, the sign-in panel. The only round shape is the avatar, a circle with the person's initials, because people aren't boxes. Borders are always 1px, except a 2px border on buttons that need an outline.

## Components

### Buttons
Crisp and solid, with no lift or bounce.
- **Shape:** gently squared (6px), 0.75rem × 1.4rem padding; the small size is 0.5rem × 1rem at 0.875rem.
- **Accent:** Sun Gold with Summit Navy text, for the main action on a navy surface (the welcome note).
- **Primary:** also the main action on light surfaces, including Sign in and Set password on the ivory sign-in panel.
- **Primary:** Summit Navy with Ivory text, for secondary but important actions (Email all, Sign up).
- **Hover / Focus:** the background darkens one step (Accent → #f5b43c, Primary → Night Ridge) over 150ms ease-out, and keyboard focus shows the teal focus ring. Disabled buttons drop to 60% opacity.
- **Link button:** underlined inline text for low-emphasis actions (Sign out, Forgot password?).

### Chips (filters)
- **Style:** white, 1px Birch Line border, 3px corners, Inter 500 at 0.875rem.
- **State:** the active chip turns Summit Navy with Ivory text and sets `aria-pressed`.
- **Use:** the primary single-choice filter on a list is a chip row with at most 5 options (member status, tour type, inactivity period). Secondary filters are a dropdown with a visible label beside it (Role, When). Filters and sort order live in the URL so they survive going back.

### Tags & Badges
- **Tags** mark the terrain (Via ferrata, Hiking, Canyoning, eMTB) and follow the Tinted Terrain Rule.
- **Badges** mark role (Admin: solid navy; Guide: sun-gold tint with amber ink (#5c4600); Member/Participant: parchment) and membership status (Active: forest tint; New: glacier-teal tint; Inactive: coral tint). Upcoming tours use the teal tint too. Status is an organizer's lens: it is never shown to members about themselves.
- Both use Inter 600 at 0.75rem, 3px corners and tight padding (0.15rem × 0.5rem), and never wrap.

### Cards / Containers
- **Corner Style:** 6px.
- **Background:** Page White on the Logbook Ivory page.
- **Shadow Strategy:** none (see the Ruled Page Rule).
- **Border:** 1px Birch Line.
- **Internal Padding:** 1–1.5rem. A card header is a 1rem × 1.25rem strip with a Birch Line rule below it, holding a Headline and an optional link on the right.

### Tables
The staff's working surface. Parchment header row in the uppercase Label style; 0.8rem × 1.25rem cells; 1px Birch Line between rows; numeric columns right-aligned with tabular numerals. Clickable rows get a warm hover (#fcf7ee) and a pointer cursor, and always contain a real link for keyboard users.
- **Sorting:** sortable headers are buttons with a small drawn up/down chevron and `aria-sort`; a "Showing X of Y" line above the table is announced politely when filters change.
- **Phones (≤640px):** tables stack. Each row becomes an entry, and each cell shows its column name as a small uppercase label on the left.

### Inputs / Fields
- **Style:** white, 1px Birch Line border, 6px corners, 2.6rem minimum height, 16px text so iOS doesn't zoom when a field is focused; the label above is Inter 600 at 0.875rem, with an optional 0.8rem hint below the field.
- **Focus:** the border turns Deep Teal and the focus ring appears.
- **Error:** the message sits above the form on a coral tint in coral ink, tied to the fields with `aria-describedby`. Notices use a teal tint in Teal Ink.

### Navigation
- **Style:** a navy sidebar with the Entropija badge (60px wide) and an "Outdoor Community" label at the top, the nav list in the middle, and the signed-in person (avatar, name, role, Sign out) pinned at the bottom.
- **States:** default items in Ivory at 75%; hover gets a 6% white wash; the active item is Sun Yellow text on a 15% sun-yellow wash, weight 600.
- **Mobile:** collapses into a top bar with a three-line menu toggle.

### Logbook Entry (signature)
How a member sees their own tours, instead of a table. A 9rem date column (tabular, Slate Ink) beside the entry: the tour title in the Title role, a meta line with the terrain tag, place and country, and a crew line with overlapping 26px initials (2px white ring, "+n" after five) and "Guide: …" or "You guided". Entries sit in a white panel per season with a parchment header ("Autumn 2026" plus "3 tours · 5 days"). The next tour sits above everything in a navy-outlined panel with a navy "Next up" label strip in sun-yellow type. With no tours yet, a dashed-border panel says the logbook starts with the first tour.

### Guide Logbook
The printable record of tours a guide led: a card with Dates, Tour (with terrain tag), Place, Grade, Days, Participants and Co-guides, a parchment totals row, and a "Generated on" line. The Print button prints only this card, on plain white, with the guide's name added to the title. When demo data is in use, the demo notice is inside the card, so it is printed too.

### Demo Strip
While the app runs on made-up data, a sun-yellow tint strip with dark amber text (#5c4600) and a drawn info icon sits at the top of every page, and the browser title starts with "Demo". It never goes away while demo data is in use.

### Forms
A white card on the ivory page with a responsive two-column grid (fields at least 240px wide; title, type and notes span the full width). Each field is label (Small, 600) → control → error (coral ink, 600) → hint (Small, Slate Ink), wired with `aria-describedby`; optional fields say so after the label instead of marking required ones. Invalid controls get a coral-ink border; a coral-tint alert above the actions says that fields need attention. Actions sit bottom-left: Primary "Save", Ghost "Cancel". Single choices with few options (tour type) are chip-style radios.

### Member Picker
For choosing guides and participants: selected people as navy 3px chips with a drawn × (click to remove), a search field that ignores diacritics, and a scrollable 16rem checkbox list of initials, name and email. Checked rows get a teal tint.

### Confirmation Dialog
Native `<dialog>` (focus trapped, Escape cancels, focus starts on Cancel), 440px, 6px corners, the overlay shadow over a 55% navy backdrop. Used only for deleting a tour, archiving a member and erasing personal data. Destructive confirms use the Danger button (solid coral ink, white text).

### Money
Amounts are tabular, weight 600, never wrapped: "25 €" / "25,50 €" in Serbian, "€25" / "€25.50" in English. Owed amounts are coral ink; settled shows a muted dash. A member's own debt is a coral-tint panel at the top of their logbook listing each unpaid tour: stated plainly, not alarming. Staff edit payments inline in the tour's payments table (amount paid, optional personal price) with a one-click "Mark paid".

### Save Confirmation
After a save or delete, a forest-tint strip with a drawn check ("Tour saved.") appears at the top of the next page and is announced politely; it disappears on the next navigation.

### Language Switch
A compact SR | EN segmented control (3px corners, 1px border, 0.75rem uppercase labels). The active language is filled: navy on light surfaces, a sun-yellow wash on navy. It sits in the sidebar's user block and at the top right of the sign-in panel, so the language can be changed before signing in.

### Logo
The real Entropija badge, cropped from docs/images/entropy-logo.jpg, with 3px corners: 60px wide in the sidebar and 88px on the sign-in bar, always on navy. Never redrawn, recoloured or placed on a tint. The badge is too detailed below about 48px, so the favicon and home-screen icon use a simple mark instead: a navy tile with a sun-gold peak and ivory snowcap (frontend/public/favicon.svg).

### Avatar (signature)
A circle with the person's initials in Inter 700 on Trail Sand (at least 11px text). On the profile header it grows to 64px and becomes solid navy with Sun Gold initials.

## Do's and Don'ts

### Do:
- **Do** separate surfaces with a 1px Birch Line (#e5ddd0) or a tone step, never a soft floating shadow.
- **Do** keep corners at 3px for labels and chips and 6px for buttons, inputs and panels.
- **Do** use tabular numerals for every compared number and right-align numeric columns.
- **Do** colour-code terrain with tints and same-hue dark text (the Tinted Terrain Rule).
- **Do** give every interactive element the teal focus ring, and make clickable rows contain a real link.
- **Do** keep touch targets at least 44px on touch devices (chips, SR/EN buttons, the menu toggle, link buttons).
- **Do** show the demo strip whenever data isn't real, and keep status labels (Active / New / Inactive) out of a member's view of themselves.
- **Do** show owed money in coral ink and only to staff or to the person who owes it.
- **Do** confirm only destructive or hard-to-undo actions with a dialog; everything else saves directly with a save confirmation.
- **Do** keep all copy translatable. Serbian and English are equal, and Serbian names (č, ć, đ, š, ž) must never be clipped or wrap awkwardly.

### Don't:
- **Don't** use gradients, including subtle ones behind hero areas, buttons or avatars.
- **Don't** load fonts from Google's servers; use the self-hosted packages.
- **Don't** use pill-shaped buttons, chips or badges; that was the previous look and has been replaced.
- **Don't** lift elements on hover (`translateY`); state changes are colour changes.
- **Don't** put sun-yellow text on white or ivory; it fails contrast. Yellow is a fill or a highlight on navy.
- **Don't** use Archivo Black for body text, buttons or labels.
- **Don't** show demo data (made-up members, tours or statistics) as if it were real.

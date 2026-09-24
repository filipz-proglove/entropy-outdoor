# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three groups use the app, and none of them dominates; design for all three as first-class.

- **Admins** (the organizers of Entropy Outdoor Community): keep the member list, record tours and who came, and follow up with people who have gone quiet. Mostly at a desk, but not exclusively.
- **Guides** (licensed mountain guides, members of GSS Serbia, the mountain rescue service): create and edit tours, record participants, and need a record of the tours they led.
- **Members** (several hundred, at most ~1,000–2,000 people): look at their own profile and tour history. Typically on a phone.

## Product Purpose

A members-and-tours register for a hiking and mountain-guiding community in Serbia. It records who the members are and which tours (via ferrata, hiking, canyoning, eMTB) each of them did, and who led them.

Success in the first season means all four of:

1. **One source of truth.** Every member and every tour lives in the app. The spreadsheets, WhatsApp threads, paper sign-up sheets and memory it replaces can be retired.
2. **Win people back.** The inactive-members report leads to people who have gone quiet coming on tours again.
3. **Guide logbooks.** Guides can show the tours they led, e.g. for licensing, GSS certification or insurance.
4. **Members feel it.** Members open the app to see their own record and feel part of the crew.

## Positioning

This is not a booking or ticketing platform and not an agency tool. It is the community's own memory: who belongs, where they went together, and who kept them safe. The organization's public stance ("We're not an agency. We're a community", safety as a prerequisite, licensed guides only) is what the record exists to support.

## Operating Context

- Today the same information is scattered across spreadsheets, WhatsApp, paper or form sign-ups, and people's memory. The app has to be easier than all of these or it will not replace them.
- Tours happen in the mountains across Serbia, the Balkans and Europe, often without signal. Offline reading is wanted eventually but deliberately out of scope for now.
- Members are invited by admins; there is no public sign-up. Sign-in is by email and password (Cognito).
- Tours run in seasons ("Spring 2026 — 11 adventures, 5 countries"); groups are small (max 8 participants per guide).

## Capabilities and Constraints

- **Roles:** member (reads own profile, tour history and what they owe), guide (creates and edits tours, manages participants, records payments), admin (everything, including creating, editing, archiving and erasing members, deleting tours, and the inactive-members report). On a tour a person is either a guide (leader; several per tour are possible) or a participant.
- **Payments:** amounts are in **EUR**, stored as integer cents. A tour has an optional price per participant; guides never pay. Each participant has an amount paid and an optional personal price (discount). What someone owes = price − paid, never negative, summed across tours (upcoming tours included). Staff see and edit payments per tour and see an outstanding-payments report; members see only their own balance, never other people's amounts. How members actually pay (bank transfer, cash) is not recorded yet.
- **Members lifecycle:** removing a member archives them (hidden from lists and reports; tours and payments kept; can be restored). A separate GDPR erasure removes name, email and phone for good while keeping anonymised tour and payment records.
- **Tour types:** via ferrata (graded, e.g. B to F), hiking & trekking, canyoning, eMTB.
- **Reports:** members inactive for a chosen period (e.g. 3, 6, 12 or 24 months), as leads for re-engagement.
- **Languages:** Serbian and English, matching the public website's SR/EN switch. Every user-facing string must be translatable. Serbian names contain diacritics (č, ć, đ, š, ž).
- **Privacy:** members are in Serbia and the EU, so GDPR applies. Data is hosted in AWS `eu-west-1`. Members see only their own data.
- **Scale:** several hundred users, up to ~2,000.
- **Undecided:** offline support (reads, possibly writes), GPX or photo uploads per tour, payment methods/receipts, and whether creating a member should automatically send a sign-in invitation (planned with the backend).

## Brand Commitments

- Name: **Entropy Outdoor Community** (short form "Entropy"). It is a sports association (udruženje), not a company.
- Public site: https://entropycommunity.com (SR/EN). It is the existing identity; the app must read as the same organization.
- Voice, taken from the site: direct, warm, safety-serious without being grim, with a dry wink. Taglines in use: "Adventure. Safety. Community." and "Entropy always increases with time."

## Evidence on Hand

- **A real member list** exists as an export and can be imported. It is not in the repository yet.
- **The Entropija logo** (badge with the "ENTROPIJA" wordmark): `docs/images/entropy-logo.jpg`, 370×255 JPEG.
- There is **no** importable tour history and no tour photos in the repository. The member names, tours and dates currently in `frontend/src/api/mockData.ts` are made up for demo purposes and must never be presented as real.
- Do not invent member counts, tour statistics, testimonials or certifications.

## Product Principles

1. **The record is the product.** Accurate, complete data beats features. Entering or correcting a tour or member must be quicker than updating the old spreadsheet.
2. **Every member is a person, not a row.** Show people their own story (where they went, with whom, what's next) so the app feels like belonging, not administration.
3. **Safety and accountability are visible.** Who led a tour, and the guides' record, are first-class facts, not metadata.
4. **Money is stated plainly and privately.** A member always knows what they owe and for which tour; nobody else's amounts are shown to them.
5. **Quiet members matter.** Make it easy to notice who hasn't been out in a while and to reach out.
6. **Two languages, one experience.** Serbian and English are equal; nothing ships in only one.

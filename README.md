# بلكونة — Balakona

A demo website for a fictional Egyptian cafe-restaurant in Downtown Cairo.
Everything here is invented for demonstration: the restaurant, its menu, its prices, its address and its phone number.

**This is a static demo.** There are no accounts, no uploads and no real commerce on this site.
The order and reservation buttons open WhatsApp with a pre-filled message; nothing is charged and nothing is booked.

## What is on the site

- Arabic-first, right-to-left, mobile-first menu of 55 dishes in 6 categories, with prices in EGP,
  allergen and spicy markers, photos and design cards.
- Dine-in, pickup and Cairo delivery ordering with an area-based delivery fee, sent to WhatsApp.
- A reservation form that opens WhatsApp pre-filled; the restaurant confirms by phone.
- Per-table QR codes, offers, a most-ordered rail, and a live open/closed indicator.

## Source

- `src/` — the React source the site is built from.
- `supabase/schema.sql` — database schema, row level security and seed categories.
- `supabase/seed-menu.sql` — the 55 menu items.

The admin screen that reads orders from Supabase is deliberately **not** part of this public build.

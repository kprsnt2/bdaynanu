# 🎂 Birthday Bash — Nanu & Boochi

A gamified birthday countdown that always shows **whichever kid's birthday is next**:

| Dates | Page shows |
| --- | --- |
| Mar 26 → Dec 21 | 🦄 **Boochi** (girl theme: pinks, unicorns, rainbow ride to the castle) |
| Dec 22 | 🎉 Boochi's birthday party screen, all day |
| Dec 23 → Mar 24 | 🚗 **Nanu** (boy theme: blues, vehicles, road trip to the finish flag) |
| Mar 25 | 🎉 Nanu's birthday party screen, all day |

It switches by itself at midnight. Tap the kid chips at the top to peek at the other kid's page.

## What's in it

- **Countdown** with "sleeps to go", hype messages, and a journey track from last birthday to the next one.
- **Milestone badges** that unlock at 100 / 50 / 30 / 14 / 7 / 1 days to go.
- **Stars ⭐ and levels**, with 10 level titles per theme (Little Driver → Galaxy Commander, Little Sparkle → Queen of Rainbows) and a level-up celebration.
- **Daily surprise box**: one per day. It gives a sticker for the 24-sticker book, bonus stars for streaks, and a secret 🎂 sticker that only appears on the birthday.
- **Balloon popping**: +1 ⭐ each, and the rare golden balloons are worth +5.
- **Memory match**: 6 themed pairs. Fewer moves earn more stars.
- **Birthday mode**: confetti, a cake with one candle per year to tap out (+50 ⭐), and a "Happy Birthday" tune.
- **Mystery gift and birthday story**: written by Gemini when an API key is set, with built-in ones otherwise. Stories can be read aloud.
- Synthesized sound effects with a mute button. Progress is saved per kid per birthday in the browser.

## Customize

Edit [`config/kids.ts`](config/kids.ts) to change names, birthdays, birth years and what each kid loves. Colours, stickers and level names are in [`config/themes.ts`](config/themes.ts).

## Preview any date

Add `?date=` to the URL to test without waiting:

- `?date=2026-12-22` shows Boochi's birthday party
- `?date=2026-12-23` shows Nanu's countdown
- `?date=2026-12-21T23:59:50` lets you watch the midnight switch

## Run locally

**Prerequisites:** Node.js

1. `npm install`
2. Optional: put `GEMINI_API_KEY=...` (or `API_KEY=...`) in `.env.local` for AI stories and gifts.
3. `npm run dev`

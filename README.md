# 🎂 Birthday Bash — Nanu & Boochi

A gamified birthday countdown that always shows **whichever kid's birthday is next**:

| Dates | Page shows |
| --- | --- |
| Mar 26 → Dec 21 | 🧸 **Boochi** (girl theme: pinks, teddy bears and soft toys, a choo-choo train ride to the castle) |
| Dec 22 | 🎉 Boochi's birthday party screen, all day |
| Dec 23 → Mar 24 | 🏎️ **Nanu** (boy theme: blues, racing cars, bullet trains and fire trucks, a race to the finish flag) |
| Mar 25 | 🎉 Nanu's birthday party screen, all day |

It switches by itself at midnight. To open one kid's page any time, add their name to the address:

- `/` shows whoever's birthday is next
- `/nanu` always shows Nanu's page
- `/boochi` always shows Boochi's page

These links work on Vercel because of the rewrite rule in [`vercel.json`](vercel.json).

## What's in it

- **🗝️ Secret Treasure Chest**: the big surprise. It stays locked until the birthday, and tapping it only gets a "Not yet! 🤫". Secret hints unlock at 30, 14, 7, 3 and 1 sleeps to go. On the birthday a golden key appears: unlocking the chest dims the lights for a fireworks show, then the chest opens to a handwritten-style letter from the family (read aloud, +100 ⭐).
- **Countdown** with "sleeps to go", hype messages, and a journey track from last birthday to the next one.
- **Milestone badges** that unlock at 100 / 50 / 30 / 14 / 7 / 1 days to go.
- **Stars ⭐ and levels**, with 10 level titles per theme (Little Driver → Speed Legend, Little Cuddle Bug → Queen of Cuddles) and a level-up celebration.
- **Daily surprise box**: one per day. It gives a sticker for the 24-sticker book (the sticker's name is read aloud), bonus stars for streaks, and a secret 🎂 sticker that only appears on the birthday.
- **Balloon popping**: +1 ⭐ each, and the rare golden balloons are worth +5.
- **Racing game**: tap left or right (or use the arrow keys) to switch lanes. The vehicles are drawn top-down in [`utils/sprites.ts`](utils/sprites.ts).
  - Nanu's **🏁 Star Racer**: grab ⭐ and 🏆 and dodge 🚧 and 🛢️. The road speeds up and adds obstacles over time, with 3 lives and a best score to beat.
  - Boochi's **🚂 Teddy Train**: a slow, gentle 30-second ride catching teddies, bunnies and puppies. Rain clouds only make the train wobble.
- **Hide-and-find game**:
  - Boochi's **🙈 Peek-a-boo**: a soft toy hides in one of 3 boxes and the boxes swap slowly (1 swap at first, up to 3 as she plays). Wrong boxes say "Not here!" and she keeps looking, and finding it says "Peek-a-boo! You found Teddy!" aloud.
  - Nanu's **🚦 Garage Shuffle**: a shell game. Follow the garage hiding the vehicle while they shuffle, with more and faster swaps each level and a 4th garage from level 5.
  - How each game plays is set by `playLevel` in [`config/kids.ts`](config/kids.ts).
- **🚒 Fire Rescue**: tap burning buildings to spray water from the fire truck.
  - Boochi: one fire at a time, one tap puts it out, with a siren and cheers. Putting out 8 saves the town.
  - Nanu: 60 seconds of faster fires that grow (big ones need more sprays) and spread if left too long, a water tank to refill at the 🚰 hydrant, and game over if 4 burn at once.
- **🖍️ Colouring book**: tap-to-fill pictures (teddy, cake, train and fire truck for Boochi; racing car with Nanu's age on it, fire truck, train and cake for Nanu), plus a 🌈 surprise-colour brush.
  - Colours are saved, and finishing a picture gives +10 ⭐.
  - "Save picture" shares the image on phones (e.g. to WhatsApp) or downloads it, signed "Coloured by …".
  - The pictures are simple shapes in [`config/coloring.ts`](config/coloring.ts).
- **Memory match**: 3 pairs with big cards for toddler Boochi, 6 pairs for Nanu. Fewer moves earn more stars.
- **Birthday mode**: confetti, a cake with one candle per year (+50 ⭐ when they're all out), and a "Happy Birthday" tune.
- **🎤 Blow out the candles for real**: on the birthday, tap "Blow for real!" and blow at the phone. The flames bend and go out one by one while a meter shows how hard you're blowing. It only reacts to the rushing noise of a blow, so singing, talking, music and claps don't put candles out. The sound is analysed on the phone only (nothing is recorded or sent), the mic turns off once the candles are out, and tapping the flames always still works. If a real phone is too sensitive or not sensitive enough, adjust the two numbers at the top of [`utils/blow.ts`](utils/blow.ts).
- **Mystery gift and birthday story**: written by Gemini when an API key is set, with built-in ones otherwise. Stories can be read aloud.
- Synthesized sound effects with a mute button. Progress is saved per kid per birthday in the browser.

## Customize

Edit [`config/kids.ts`](config/kids.ts) to change names, birthdays, birth years, what each kid loves, the memory game size, and the **secret letter** in each kid's `surprise` (`{name}` and `{age}` fill in automatically). To add a photo to the letter, put it in a `public/` folder (for example `public/photos/boochi.jpg`) and set `photo: '/photos/boochi.jpg'`.

**🎙️ Your own voices in the treasure chest:** record a message on your phone (a Voice Memo `.m4a` or an `.mp3`), put it in `public/voices/` (for example `public/voices/boochi.m4a`), and set `voice: '/voices/boochi.m4a'` in that kid's `surprise`. It plays when the chest opens, and again from the "▶ Hear Amma & Nanna" button. If the file can't be played, the letter is read aloud by the computer voice instead. Colours, stickers and level names are in [`config/themes.ts`](config/themes.ts).

## Preview any date

Add `?date=` to the URL to test without waiting:

- `?date=2026-12-22` shows Boochi's birthday party (try the golden key!)
- `?date=2026-12-23` shows Nanu's countdown
- `?date=2026-12-21T23:59:50` lets you watch the midnight switch

Previews start a fresh game and save nothing, so peeking never opens the real chest or uses up a sticker.

## 📲 Android app

The same app is also an Android app: it carries the whole site inside it, so it works **offline and without a browser**. That makes it ideal for a kid's tablet with the browser turned off.

**Download:** https://github.com/kprsnt2/bdaynanu/releases/download/android-latest/BirthdayBash.apk

- **Automatic builds:** GitHub Actions ([`.github/workflows/android.yml`](.github/workflows/android.yml)) rebuilds the APK on every update to `main` and replaces the file at that link. To update the tablet, install the new APK over the old one; stars and stickers are kept.
- **Phone features:** inside the app, the tablet's own text-to-speech reads things aloud, the microphone works for "Blow for real!", and "Save picture" opens Android's share sheet.
- **Choosing a kid:** the app shows whoever's birthday is next. There's no address bar, so `/nanu` and `/boochi` aren't available in the app.
- **Signing key:** `android/app/birthday-bash.keystore` is committed on purpose so every build can update the last one. It is fine for installing from GitHub. For a Google Play release, sign with a private upload key instead.
- **Building it yourself:** run `npm run android`, then open the `android/` folder in Android Studio.

## Run locally

**Prerequisites:** Node.js

1. `npm install`
2. Optional: put `GEMINI_API_KEY=...` (or `API_KEY=...`) in `.env.local` for AI stories and gifts.
3. `npm run dev`

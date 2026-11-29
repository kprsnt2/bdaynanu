import React, { useCallback, useEffect, useMemo, useState } from 'react';
import BackgroundDecor from './components/BackgroundDecor';
import Balloons from './components/Balloons';
import BirthdayCelebration, { CANDLE_BONUS } from './components/BirthdayCelebration';
import BirthdayWizard from './components/BirthdayWizard';
import Card from './components/Card';
import Countdown from './components/Countdown';
import DailySurprise from './components/DailySurprise';
import Journey from './components/Journey';
import MemoryGame from './components/MemoryGame';
import ColoringBook from './components/ColoringBook';
import FireRescueGame from './components/FireRescueGame';
import HideSeekGame from './components/HideSeekGame';
import MysteryGift from './components/MysteryGift';
import RacerGame from './components/RacerGame';
import SecretChest, { TREASURE_STARS } from './components/SecretChest';
import StarBar from './components/StarBar';
import { KIDS } from './config/kids';
import { THEMES } from './config/themes';
import { useKidProgress } from './hooks/useKidProgress';
import { useNow } from './hooks/useNow';
import { isTimeTravel } from './utils/clock';
import { ANDROID_APP_URL, isNativeApp } from './utils/native';
import { kidFromUrl } from './utils/route';
import { formatBirthday, getStatuses, startOfDay } from './utils/dates';
import { isMuted, setMuted } from './utils/sound';

const setFavicon = (emoji: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${emoji}</text></svg>`;
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const App: React.FC = () => {
  const now = useNow();
  const dayStart = startOfDay(now).getTime();
  // Recomputed once per day — at midnight the page switches to the next kid on its own.
  const statuses = useMemo(() => getStatuses(KIDS, new Date(dayStart)), [dayStart]);

  // `/nanu` or `/boochi` always shows that kid; any other address follows the next birthday.
  const [pinnedId] = useState(() => kidFromUrl(KIDS));
  const status = statuses.find((s) => s.kid.id === pinnedId) ?? statuses[0];
  const { kid, isBirthdayToday: isBirthday, turningAge } = status;
  const theme = THEMES[kid.theme];

  const [progress, update] = useKidProgress(status.seasonKey);
  const [muted, setMutedState] = useState(isMuted);

  const handlePop = useCallback(
    (points: number) => update((p) => ({ ...p, stars: p.stars + points, pops: p.pops + 1 })),
    [update],
  );
  const handleMemoryWin = useCallback(
    (moves: number, stars: number) =>
      update((p) => ({
        ...p,
        stars: p.stars + stars,
        memoryWins: p.memoryWins + 1,
        bestMemoryMoves: p.bestMemoryMoves === null ? moves : Math.min(p.bestMemoryMoves, moves),
      })),
    [update],
  );
  const handleCandles = useCallback(
    () => update((p) => (p.candlesBlown ? p : { ...p, stars: p.stars + CANDLE_BONUS, candlesBlown: true })),
    [update],
  );
  const handleRaceEnd = useCallback(
    (score: number, stars: number) =>
      update((p) => ({ ...p, stars: p.stars + stars, bestRace: p.bestRace === null ? score : Math.max(p.bestRace, score) })),
    [update],
  );
  const handleHideFound = useCallback(
    (stars: number, level: number) =>
      update((p) => ({
        ...p,
        stars: p.stars + stars,
        hideFinds: p.hideFinds + 1,
        bestHideLevel: Math.max(p.bestHideLevel, level),
      })),
    [update],
  );
  const handleFireEnd = useCallback(
    (firesOut: number, stars: number, won: boolean) =>
      update((p) => ({
        ...p,
        stars: p.stars + stars,
        bestFire: p.bestFire === null ? firesOut : Math.max(p.bestFire, firesOut),
        fireWins: p.fireWins + (won ? 1 : 0),
      })),
    [update],
  );
  const handleTreasure = useCallback(
    () => update((p) => (p.surpriseOpened ? p : { ...p, stars: p.stars + TREASURE_STARS, surpriseOpened: true })),
    [update],
  );
  const toggleMute = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };

  useEffect(() => {
    document.title = isBirthday ? `🎉 Happy Birthday ${kid.name}!` : `${kid.title}'s Birthday Bash`;
    setFavicon(isBirthday ? '🎂' : theme.heroEmoji);
  }, [kid, theme, isBirthday]);

  const chest = (
    <SecretChest
      key={`${status.seasonKey}-${isBirthday}`}
      status={status}
      theme={theme}
      opened={progress.surpriseOpened}
      onOpen={handleTreasure}
    />
  );

  return (
    <div className={`min-h-screen w-full ${theme.pageBg} flex flex-col items-center relative overflow-x-hidden`}>
      <BackgroundDecor emojis={theme.decor} />
      <Balloons colors={theme.balloonColors} bonusEmoji={theme.bonusEmoji} onPop={handlePop} />

      {/* Wrappers ignore taps so balloons showing between the cards can still be popped. */}
      <main className="relative z-10 w-full max-w-4xl px-4 pt-4 pb-10 flex flex-col items-center gap-6 pointer-events-none">
        {isTimeTravel && (
          <div className="pointer-events-auto rounded-full bg-amber-100 border-2 border-amber-300 px-4 py-1.5 text-sm font-semibold text-amber-800">
            🕰️ Preview of {now.toDateString()} (nothing is saved) ·{' '}
            <a className="underline" href={window.location.pathname}>
              back to today
            </a>
          </div>
        )}

        <div className="w-full flex justify-center sm:justify-end">
          <StarBar stars={progress.stars} theme={theme} seasonKey={status.seasonKey} muted={muted} onToggleMute={toggleMute} />
        </div>

        <header className="text-center mt-2">
          <div className="text-6xl sm:text-7xl hero-bounce inline-block" aria-hidden="true">
            {isBirthday ? '🎂' : theme.heroEmoji}
          </div>
          <h1
            className={`mt-2 text-5xl sm:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGradient} drop-shadow-sm pb-2 leading-tight`}
          >
            {isBirthday ? (
              <>
                Happy Birthday, <br className="sm:hidden" />
                {kid.title}!
              </>
            ) : (
              <>
                {kid.title}'s <br className="sm:hidden" />
                Birthday Bash!
              </>
            )}
          </h1>
          <p className={`text-xl sm:text-2xl font-semibold mt-2 ${theme.mutedText}`}>
            {formatBirthday(kid)} •{' '}
            {turningAge ? (
              <>
                {isBirthday ? '' : 'Turning '}
                <span className={`text-3xl ${theme.accentText}`}>{turningAge}</span>
                {isBirthday ? ' today! 🎉' : '!'}
              </>
            ) : (
              theme.ageBadge
            )}
          </p>
        </header>

        {/* The secret chest: first thing on the birthday (golden key!), under the countdown other days. */}
        {isBirthday && chest}
        {isBirthday ? (
          <BirthdayCelebration
            key={status.seasonKey}
            status={status}
            theme={theme}
            candlesBlown={progress.candlesBlown}
            onAllBlown={handleCandles}
          />
        ) : (
          <Card theme={theme}>
            <Countdown targetDate={status.nextBirthday} now={now} sleeps={status.sleeps} theme={theme} />
            <Journey status={status} theme={theme} />
          </Card>
        )}
        {!isBirthday && chest}

        <div className="w-full grid gap-6 md:grid-cols-2">
          <DailySurprise key={kid.id} theme={theme} progress={progress} update={update} now={now} isBirthday={isBirthday} />
          <MemoryGame key={kid.id} theme={theme} pairs={kid.memoryPairs} best={progress.bestMemoryMoves} onWin={handleMemoryWin} />
        </div>

        <div className="w-full grid gap-6 md:grid-cols-2">
          <RacerGame key={`race-${kid.id}`} theme={theme} playLevel={kid.playLevel} best={progress.bestRace} onFinish={handleRaceEnd} />
          <HideSeekGame
            key={`hide-${kid.id}`}
            theme={theme}
            playLevel={kid.playLevel}
            bestLevel={progress.bestHideLevel}
            finds={progress.hideFinds}
            onFound={handleHideFound}
          />
        </div>

        <div className="w-full grid gap-6 md:grid-cols-2">
          <FireRescueGame
            key={`fire-${kid.id}`}
            theme={theme}
            playLevel={kid.playLevel}
            best={progress.bestFire}
            wins={progress.fireWins}
            onFinish={handleFireEnd}
          />
          <ColoringBook
            key={`color-${kid.id}`}
            theme={theme}
            kidName={kid.name}
            age={turningAge}
            coloring={progress.coloring}
            done={progress.coloringDone}
            update={update}
          />
        </div>

        <MysteryGift key={`gift-${kid.id}`} kid={kid} theme={theme} />
        <BirthdayWizard key={`story-${kid.id}`} kid={kid} age={turningAge} theme={theme} />

        <p className={`text-center text-sm font-semibold ${theme.mutedText}`}>
          🎈 Pop balloons for stars — golden {theme.bonusEmoji} balloons are worth 5! · {progress.pops} popped so far
        </p>
      </main>

      <footer className={`relative z-10 mt-auto pb-8 text-sm font-medium ${theme.mutedText}`}>
        <p>Made with ❤️ for {KIDS.map((k) => k.name).join(' & ')} 🎂</p>
        {!isNativeApp && (
          <p className="mt-2 text-center text-xs">
            Parents:{' '}
            <a className="underline" href={ANDROID_APP_URL}>
              📲 get the Android app
            </a>
          </p>
        )}
      </footer>
    </div>
  );
};

export default App;

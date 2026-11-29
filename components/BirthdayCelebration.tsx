import React, { useEffect, useRef, useState } from 'react';
import type { Theme } from '../config/themes';
import { micSupported, useBlowDetector } from '../hooks/useBlowDetector';
import { confettiRain, fireConfetti } from '../utils/confetti';
import type { KidStatus } from '../utils/dates';
import { ordinal } from '../utils/dates';
import { playBirthdaySong, sfx } from '../utils/sound';
import Card from './Card';

interface Props {
  status: KidStatus;
  theme: Theme;
  /** Already got the candle stars this birthday? */
  candlesBlown: boolean;
  onAllBlown: () => void;
}

const CANDLE_BONUS = 50;
const SONG_SECONDS = 12;
/**
 * Steady blowing needed per candle. Short noises (claps, a "sh" while talking) are shorter
 * than this and fade away, so only a real blow puts candles out.
 */
const BLOW_MS_PER_CANDLE = 150;

/** Shown all day on the birthday: confetti, a cake with candles to blow out, and the birthday song. */
const BirthdayCelebration: React.FC<Props> = ({ status, theme, candlesBlown, onAllBlown }) => {
  const { kid, turningAge } = status;
  const candleCount = Math.min(Math.max(turningAge ?? 5, 1), 10);
  const [blown, setBlown] = useState<boolean[]>(() => Array(candleCount).fill(false));
  const [singing, setSinging] = useState(false);
  const [bonus, setBonus] = useState(false);
  const [windy, setWindy] = useState(false);
  const timers = useRef<number[]>([]);
  const allOut = blown.every(Boolean);

  // Mic state lives in refs: it updates ~30 times a second without re-rendering the cake.
  const blownRef = useRef(blown);
  blownRef.current = blown;
  const blowCharge = useRef(0);
  const windyRef = useRef(false);
  const meterRef = useRef<HTMLDivElement>(null);

  const blowOut = (i: number) => {
    blownRef.current = blownRef.current.map((b, j) => b || j === i);
    setBlown((prev) => (prev[i] ? prev : prev.map((b, j) => b || j === i)));
  };

  const mic = useBlowDetector((blowing, loudness, elapsedMs) => {
    const meter = meterRef.current;
    if (meter) {
      meter.style.width = `${Math.min(100, (loudness / 0.3) * 100)}%`;
      meter.style.backgroundColor = blowing ? '#22C55E' : '#9CA3AF';
    }
    if (windyRef.current !== blowing) {
      windyRef.current = blowing;
      setWindy(blowing);
    }

    blowCharge.current = blowing ? blowCharge.current + elapsedMs : Math.max(0, blowCharge.current - elapsedMs);
    if (blowCharge.current < BLOW_MS_PER_CANDLE) return;
    blowCharge.current -= BLOW_MS_PER_CANDLE;

    const lit = blownRef.current.flatMap((out, j) => (out ? [] : [j]));
    if (!lit.length) return;
    sfx.puff();
    blowOut(lit[Math.floor(Math.random() * lit.length)]);
  });

  useEffect(() => {
    fireConfetti({ colors: theme.confettiColors, count: 180, y: 0.3 });
    confettiRain(theme.confettiColors, 120);
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, [theme]);

  // Celebrate once every candle is out — however they were blown out.
  const wasAllOut = useRef(allOut);
  useEffect(() => {
    if (allOut && !wasAllOut.current) {
      mic.stop();
      windyRef.current = false;
      setWindy(false);
      timers.current.push(
        window.setTimeout(() => {
          sfx.win();
          fireConfetti({ colors: theme.confettiColors, count: 200, x: 0.3, y: 0.5 });
          fireConfetti({ colors: theme.confettiColors, count: 200, x: 0.7, y: 0.5 });
          if (!candlesBlown) {
            setBonus(true);
            onAllBlown();
          }
        }, 300),
      );
    }
    wasAllOut.current = allOut;
  }, [allOut]);

  const tapCandle = (i: number) => {
    if (blown[i]) return;
    sfx.puff();
    blowOut(i);
  };

  const relight = () => {
    blowCharge.current = 0;
    setBlown(Array(candleCount).fill(false));
  };

  const sing = () => {
    if (!playBirthdaySong()) return;
    setSinging(true);
    confettiRain(theme.confettiColors, 80);
    timers.current.push(window.setTimeout(() => setSinging(false), SONG_SECONDS * 1000));
  };

  // Sized so up to 10 candles still fit on a phone.
  const topWidth = Math.max(150, candleCount * 24 + 24);
  const listening = mic.state === 'listening';

  return (
    <Card theme={theme} className="text-center overflow-hidden">
      <p className="text-5xl sm:text-6xl">🎉🥳🎉</p>
      <h2 className={`mt-2 text-3xl sm:text-5xl font-bold ${theme.heading}`}>IT'S YOUR BIRTHDAY!</h2>
      <p className={`mt-2 text-xl sm:text-2xl font-semibold ${theme.mutedText}`}>
        {turningAge ? `Happy ${ordinal(turningAge)} birthday, ${kid.name}!` : `Happy birthday, ${kid.name}!`}
      </p>

      {/* The cake */}
      <div className="mt-8 flex flex-col items-center select-none" aria-label="Birthday cake">
        <div
          className={`flex justify-center gap-1 -mb-1 relative z-10 ${windy ? 'windy' : ''}`}
          style={{ width: topWidth }}
        >
          {blown.map((out, i) => (
            <button
              key={i}
              type="button"
              onClick={() => tapCandle(i)}
              className="relative flex flex-col items-center w-5 pt-8 touch-manipulation"
              aria-label={out ? 'Candle blown out' : `Blow out candle ${i + 1}`}
            >
              {out ? (
                <span className="absolute top-0 text-xl smoke">💨</span>
              ) : (
                <span className="absolute top-1 w-4 h-6 rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-gradient-to-t from-orange-500 via-yellow-300 to-yellow-50 flame shadow-[0_0_12px_4px_rgba(253,224,71,0.7)]" />
              )}
              <span className="block w-3 h-12 rounded-sm candle-stripes" />
            </button>
          ))}
        </div>
        <div className={`relative h-16 rounded-t-3xl shadow-lg ${theme.cakeTop}`} style={{ width: topWidth }}>
          <div className="absolute inset-x-0 top-0 h-5 bg-white rounded-t-3xl frosting-drips" />
        </div>
        <div className={`relative h-20 rounded-t-2xl rounded-b-xl shadow-lg ${theme.cakeBottom}`} style={{ width: topWidth + 50, maxWidth: '100%' }}>
          <div className="absolute inset-x-0 top-0 h-5 bg-white/90 rounded-t-2xl frosting-drips" />
          <div className="absolute inset-x-0 bottom-3 text-center text-xl tracking-[0.4em]">{theme.decor.slice(0, 4).join('')}</div>
        </div>
        <div className="h-3 rounded-full bg-gray-300/80 shadow" style={{ width: topWidth + 80, maxWidth: '100%' }} />
      </div>

      <p className={`mt-6 text-xl font-bold ${allOut ? 'text-amber-500' : theme.accentText}`}>
        {allOut
          ? '🌟 Make a wish! 🌟'
          : listening
            ? '💨 Blow hard at the screen!'
            : '👆 Tap the flames to blow out the candles!'}
      </p>
      {bonus && <p className="text-lg font-bold text-amber-500 gift-pop">+{CANDLE_BONUS} birthday stars ⭐</p>}

      {/* Blow for real, using the microphone */}
      {!allOut && micSupported && (
        <div className="mt-3">
          {listening ? (
            <div className="inline-flex flex-col items-center gap-2 rounded-2xl bg-white/85 px-5 py-3 shadow" role="status">
              <span className="font-bold text-emerald-600">🎤 Listening… blow on the candles! 💨</span>
              <div className="h-3 w-52 rounded-full bg-gray-200 overflow-hidden" aria-hidden="true">
                <div ref={meterRef} className="h-full w-0 rounded-full transition-[width] duration-100" />
              </div>
              <span className="text-xs text-gray-500">The sound stays on this phone — nothing is recorded.</span>
              <button type="button" onClick={mic.stop} className="text-xs font-semibold text-gray-500 underline">
                Stop listening
              </button>
            </div>
          ) : mic.state === 'blocked' ? (
            <p className="text-sm font-semibold text-gray-500">
              🎤 The microphone isn't allowed for this site — just tap the flames! 👆
            </p>
          ) : (
            <button
              type="button"
              onClick={mic.start}
              disabled={mic.state === 'starting'}
              className="px-6 py-3 rounded-full font-bold text-white text-lg shadow-lg active:scale-95 disabled:opacity-70 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600"
            >
              {mic.state === 'starting' ? '🎤 Getting ready…' : '🎤 Blow for real!'}
            </button>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={sing}
          disabled={singing}
          className={`px-6 py-3 rounded-full font-bold text-white text-lg shadow-lg active:scale-95 disabled:opacity-70 ${theme.button}`}
        >
          {singing ? '🎶 Singing…' : '🎵 Play Happy Birthday'}
        </button>
        {allOut && (
          <button
            type="button"
            onClick={relight}
            className="px-6 py-3 rounded-full font-bold text-gray-700 bg-white shadow-lg active:scale-95"
          >
            🔥 Light the candles again
          </button>
        )}
      </div>
      {singing && (
        <p className={`mt-4 text-lg font-semibold italic ${theme.mutedText}`}>
          ♪ Happy birthday dear {kid.name}, happy birthday to you! ♪
        </p>
      )}
    </Card>
  );
};

export { CANDLE_BONUS };
export default BirthdayCelebration;

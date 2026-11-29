import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Theme } from '../config/themes';
import { fireConfetti, launchFireworks } from '../utils/confetti';
import type { KidStatus } from '../utils/dates';
import { isMuted, sfx } from '../utils/sound';
import { primeSpeech, say, stopSpeaking } from '../utils/speech';
import Card from './Card';

interface Props {
  status: KidStatus;
  theme: Theme;
  /** Already opened this birthday? Then it shows open with the letter. */
  opened: boolean;
  /** Called the first time the chest is opened (award stars, remember it). */
  onOpen: () => void;
}

export const TREASURE_STARS = 100;
const SHOW_MS = 6000;

/** Hints unlock as the birthday gets closer (checked smallest first). */
const HINTS = [
  { days: 1, text: 'TOMORROW you get the golden key! 🔑' },
  { days: 3, text: 'Secret hint: there will be FIREWORKS! 🎆' },
  { days: 7, text: 'Secret hint: someone wrote something just for you ✍️' },
  { days: 14, text: 'Secret hint: it is full of love 💖' },
  { days: 30, text: 'Secret hint: it is something VERY special… 🤫' },
];

const NOT_YET = ['Not yet! 🤫', 'Shhh… no peeking! 🙈', 'Still locked! 🔒', 'Knock knock… not yet! 😄'];

type Phase = 'locked' | 'ready' | 'unlocking' | 'show' | 'open';

const fillIn = (text: string, name: string, age?: number) =>
  text.replace(/\{name\}/g, name).replace(/\{age\}/g, age === undefined ? '' : String(age));

const Chest: React.FC<{ open: boolean }> = ({ open }) => (
  <svg viewBox="0 0 200 170" overflow="visible" className={`w-full h-full ${open ? 'chest-open' : ''}`} aria-hidden="true">
    <defs>
      <linearGradient id="chest-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#B45309" />
        <stop offset="1" stopColor="#7C2D12" />
      </linearGradient>
      <linearGradient id="chest-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FDE68A" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
      <radialGradient id="chest-shine" cx="0.5" cy="0.9" r="0.7">
        <stop offset="0" stopColor="#FFFBEB" />
        <stop offset="1" stopColor="#FDE68A" stopOpacity="0" />
      </radialGradient>
      <clipPath id="chest-lid-shape">
        <path d="M20 80 V52 Q20 22 100 22 Q180 22 180 52 V80 Z" />
      </clipPath>
    </defs>

    {/* Inside of the chest, glowing once it's open */}
    <ellipse cx="100" cy="80" rx="78" ry="12" fill="#3B1D0A" />
    {open && <ellipse cx="100" cy="62" rx="95" ry="48" fill="url(#chest-shine)" className="chest-shine" />}

    {/* Body */}
    <rect x="20" y="78" width="160" height="80" rx="10" fill="url(#chest-wood)" stroke="#5B210B" strokeWidth="3" />
    <line x1="22" y1="106" x2="178" y2="106" stroke="#5B210B" strokeWidth="2" opacity="0.5" />
    <line x1="22" y1="132" x2="178" y2="132" stroke="#5B210B" strokeWidth="2" opacity="0.5" />
    <rect x="38" y="78" width="12" height="80" fill="url(#chest-gold)" />
    <rect x="150" y="78" width="12" height="80" fill="url(#chest-gold)" />

    {/* Lid (swings open around its bottom-left corner) */}
    <g className="chest-lid">
      <path d="M20 80 V52 Q20 22 100 22 Q180 22 180 52 V80 Z" fill="url(#chest-wood)" stroke="#5B210B" strokeWidth="3" />
      <g clipPath="url(#chest-lid-shape)">
        <rect x="38" y="20" width="12" height="60" fill="url(#chest-gold)" />
        <rect x="150" y="20" width="12" height="60" fill="url(#chest-gold)" />
        <rect x="20" y="72" width="160" height="8" fill="url(#chest-gold)" />
      </g>
    </g>

    {/* Lock (drops away when it opens) */}
    <g className="chest-lock">
      <rect x="86" y="70" width="28" height="34" rx="5" fill="url(#chest-gold)" stroke="#92400E" strokeWidth="2" />
      <circle cx="100" cy="84" r="4.5" fill="#451A03" />
      <path d="M97.5 86 L102.5 86 L101.5 95 L98.5 95 Z" fill="#451A03" />
    </g>
  </svg>
);

/**
 * The big surprise: a treasure chest that stays locked (with hints) until the birthday.
 * On the day a golden key appears — unlock it for a fireworks show and a letter from the family.
 */
const SecretChest: React.FC<Props> = ({ status, theme, opened, onOpen }) => {
  const { kid, isBirthdayToday, sleeps, turningAge } = status;
  const [phase, setPhase] = useState<Phase>(() => (!isBirthdayToday ? 'locked' : opened ? 'open' : 'ready'));
  const [knock, setKnock] = useState<{ id: number; text: string } | null>(null);
  const [bonus, setBonus] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const { from, photo, voice } = kid.surprise;
  const letter = fillIn(kid.surprise.message, kid.name, turningAge);
  const readLetter = (force = false) => say(`Dear ${kid.name}. ${letter} With all our love, ${from}.`, force);

  // Amma & Nanna's recorded message, if there is one. Without it, the letter is read aloud.
  const recording = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    if (!voice) return;
    const audio = new Audio(voice);
    audio.preload = 'auto';
    recording.current = audio;
    return () => {
      audio.pause();
      recording.current = null;
    };
  }, [voice]);

  /** Plays the recording (or reads the letter). `force` = a tap asked for it, so ignore mute. */
  const playMessage = (force = false) => {
    const audio = recording.current;
    if (!audio || audio.error) {
      readLetter(force);
      return;
    }
    if (!force && isMuted()) return;
    stopSpeaking();
    audio.currentTime = 0;
    audio.play().catch(() => readLetter(force));
  };

  /** Phones only play sound a tap started: warm it up during the key tap, for after the fireworks. */
  const primeMessage = () => {
    const audio = recording.current;
    if (!audio) {
      primeSpeech();
      return;
    }
    audio.muted = true;
    audio
      .play()
      .then(() => {
        audio.pause();
        audio.currentTime = 0;
      })
      .catch(() => undefined)
      .finally(() => {
        audio.muted = false;
      });
  };
  const sleepsText = `${sleeps} more ${sleeps === 1 ? 'sleep' : 'sleeps'}`;

  const tapLocked = () => {
    const text = NOT_YET[Math.floor(Math.random() * NOT_YET.length)];
    sfx.knock();
    setKnock({ id: Date.now(), text });
    say(`${text} ${sleepsText}!`);
  };

  const fireworksShow = (then: () => void) => {
    setPhase('show');
    launchFireworks({
      colors: [...theme.confettiColors, '#FDE68A', '#FFFFFF'],
      rockets: 14,
      durationMs: 4500,
      onLaunch: sfx.whistle,
      onBurst: sfx.boom,
    });
    later(then, SHOW_MS);
  };

  const unlock = () => {
    if (phase !== 'ready') return;
    setPhase('unlocking');
    sfx.unlock();
    primeMessage();
    later(() => {
      sfx.chime();
      fireworksShow(() => {
        setPhase('open');
        fireConfetti({ colors: theme.confettiColors, count: 160 });
        if (!opened) {
          setBonus(true);
          onOpen();
        }
        later(() => playMessage(), 800);
      });
    }, 900);
  };

  const isOpen = phase === 'show' || phase === 'open';

  return (
    <Card theme={theme} className="text-center overflow-hidden">
      <h2 className={`text-2xl sm:text-3xl font-bold ${theme.heading}`}>🗝️ Secret Treasure Chest</h2>
      <p className={`mt-1 text-sm sm:text-base font-semibold ${theme.mutedText}`}>
        {phase === 'locked' && `Something very special is locked inside… it opens on ${kid.name}'s birthday!`}
        {(phase === 'ready' || phase === 'unlocking') && "IT'S YOUR BIRTHDAY! Your golden key is here! 🎉"}
        {isOpen && 'You opened your birthday treasure! 💖'}
      </p>

      {/* Extra room on top once open: the lid swings up above the chest. */}
      <div className={`relative mx-auto mb-2 w-56 h-48 transition-[margin] duration-700 ${isOpen ? 'mt-24' : 'mt-6'}`}>
        {isOpen && <div className="chest-rays absolute -inset-16 rounded-full" aria-hidden="true" />}
        <button
          type="button"
          onClick={phase === 'locked' ? tapLocked : unlock}
          disabled={phase === 'unlocking' || isOpen}
          className={`relative w-full h-full ${phase === 'ready' ? 'chest-glow cursor-pointer' : ''} ${
            phase === 'locked' ? 'cursor-pointer' : ''
          }`}
          aria-label={phase === 'locked' ? 'Locked treasure chest' : phase === 'ready' ? 'Unlock the treasure chest' : 'Treasure chest'}
        >
          <span key={knock?.id} className={`block w-full h-full ${knock ? 'shake-once' : ''}`}>
            <Chest open={isOpen} />
          </span>
        </button>
        {(phase === 'ready' || phase === 'unlocking') && (
          <button
            type="button"
            onClick={unlock}
            className={`absolute right-0 top-0 text-5xl ${phase === 'ready' ? 'key-bounce' : 'key-insert'}`}
            aria-label="Golden key: tap to unlock"
          >
            🔑
          </button>
        )}
      </div>

      {phase === 'locked' && (
        <>
          <p className={`text-lg font-bold ${theme.accentText}`}>🔒 Opens in {sleepsText}</p>
          {knock && (
            <p key={knock.id} className="gift-pop mt-1 text-lg font-bold text-amber-500">
              {knock.text}
            </p>
          )}
          <ul className="mt-4 space-y-1.5 max-w-sm mx-auto text-left">
            {[...HINTS].reverse().map((h) => {
              const unlocked = sleeps <= h.days;
              return (
                <li
                  key={h.days}
                  className={`rounded-xl border-2 px-3 py-2 text-sm font-semibold ${
                    unlocked ? `${theme.softPanel} ${theme.heading}` : 'bg-gray-100/70 border-gray-200 text-gray-400'
                  }`}
                >
                  {unlocked ? h.text : `🔒 Secret hint unlocks at ${h.days} ${h.days === 1 ? 'sleep' : 'sleeps'} to go`}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {(phase === 'ready' || phase === 'unlocking') && (
        <p className={`text-xl font-bold animate-pulse ${theme.accentText}`}>👆 Tap the golden key!</p>
      )}

      {phase === 'open' && (
        <div className="gift-pop">
          <div className="letter-paper mx-auto mt-2 max-w-lg text-left rounded-2xl p-5 sm:p-6 shadow-md border-2 border-amber-200">
            {photo && <img src={photo} alt={kid.name} className="w-full max-h-72 object-cover rounded-xl mb-4 shadow" />}
            <p className="font-hand text-2xl text-gray-800">Dear {kid.name},</p>
            <p className="font-hand text-xl sm:text-2xl leading-relaxed text-gray-800 whitespace-pre-line mt-2">{letter}</p>
            <p className="font-hand text-xl sm:text-2xl text-right mt-4 text-gray-800">
              With all our love,
              <br />
              {from} ❤️
            </p>
          </div>
          {bonus && <p className="mt-3 text-lg font-bold text-amber-500">+{TREASURE_STARS} treasure stars ⭐</p>}
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => playMessage(true)}
              className={`px-6 py-3 rounded-full font-bold text-white text-lg shadow-lg active:scale-95 ${theme.button}`}
            >
              {voice ? `▶ Hear ${from}` : '🔊 Read it to me'}
            </button>
            <button
              type="button"
              onClick={() => fireworksShow(() => setPhase('open'))}
              className="px-6 py-3 rounded-full font-bold text-gray-700 bg-white text-lg shadow-lg active:scale-95"
            >
              🎆 Fireworks again
            </button>
          </div>
        </div>
      )}

      {/* Rendered on <body>: the card's glass blur would otherwise trap a fixed overlay inside the card. */}
      {phase === 'show' &&
        createPortal(
          <div className="night-sky fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 pointer-events-none" role="status">
            <p className="text-4xl sm:text-6xl font-bold text-white text-center drop-shadow-lg">
              🎆 Happy Birthday, {kid.name}! 🎆
            </p>
          </div>,
          document.body,
        )}
    </Card>
  );
};

export default SecretChest;

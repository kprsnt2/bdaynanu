import React, { useEffect, useRef, useState } from 'react';
import type { Theme } from '../config/themes';
import { fireConfetti } from '../utils/confetti';
import { sfx } from '../utils/sound';
import Card from './Card';

interface Props {
  theme: Theme;
  best: number | null;
  onWin: (moves: number, stars: number) => void;
}

interface CardFace {
  key: number;
  emoji: string;
}

const PAIRS = 6;

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const newDeck = (icons: string[]): CardFace[] =>
  shuffle(shuffle(icons).slice(0, PAIRS).flatMap((emoji) => [emoji, emoji])).map((emoji, key) => ({ key, emoji }));

/** Fewer moves → more stars. A perfect game (6 moves) earns 25. */
const starsFor = (moves: number) => 15 + Math.max(0, 16 - moves);

const MemoryGame: React.FC<Props> = ({ theme, best, onWin }) => {
  const [deck, setDeck] = useState(() => newDeck(theme.memoryIcons));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [earned, setEarned] = useState<number | null>(null);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const won = earned !== null;

  const flip = (index: number) => {
    const card = deck[index];
    if (won || flipped.length === 2 || flipped.includes(index) || matched.has(card.emoji)) return;
    sfx.flip();

    const open = [...flipped, index];
    if (open.length < 2) {
      setFlipped(open);
      return;
    }

    const totalMoves = moves + 1;
    setMoves(totalMoves);
    const [a, b] = open;
    if (deck[a].emoji !== deck[b].emoji) {
      setFlipped(open);
      timer.current = window.setTimeout(() => setFlipped([]), 850);
      return;
    }

    const nowMatched = new Set(matched).add(card.emoji);
    setMatched(nowMatched);
    setFlipped([]);
    if (nowMatched.size < PAIRS) {
      sfx.match();
      return;
    }

    const stars = starsFor(totalMoves);
    setEarned(stars);
    onWin(totalMoves, stars);
    sfx.win();
    fireConfetti({ colors: theme.confettiColors, count: 140 });
  };

  const restart = () => {
    window.clearTimeout(timer.current);
    setDeck(newDeck(theme.memoryIcons));
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setEarned(null);
  };

  return (
    <Card theme={theme} className="text-center flex flex-col">
      <h2 className={`text-2xl sm:text-3xl font-bold ${theme.heading}`}>🧠 Memory Match</h2>
      <p className={`mt-1 text-sm sm:text-base ${theme.mutedText}`}>Find all the pairs. Fewer moves = more stars!</p>
      <div className={`mt-2 flex justify-center gap-4 text-sm font-bold ${theme.mutedText}`}>
        <span>Moves: {moves}</span>
        <span>Best: {best ?? '—'}</span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-3 mt-4 mx-auto w-full max-w-xs">
        {deck.map((card, i) => {
          const isOpen = flipped.includes(i) || matched.has(card.emoji);
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => flip(i)}
              className={`flip-card aspect-square ${isOpen ? 'is-flipped' : ''}`}
              aria-label={isOpen ? card.emoji : 'Hidden card'}
            >
              <span className="flip-inner">
                <span className={`flip-face rounded-xl shadow-md flex items-center justify-center text-2xl text-white font-bold ${theme.button}`}>
                  ?
                </span>
                <span
                  className={`flip-face flip-front rounded-xl shadow-md flex items-center justify-center text-3xl sm:text-4xl bg-white border-2 ${
                    matched.has(card.emoji) ? 'border-emerald-400' : 'border-white'
                  }`}
                >
                  {card.emoji}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto pt-4 min-h-[4.5rem]">
        {won ? (
          <div className="gift-pop">
            <p className={`text-xl font-bold ${theme.heading}`}>
              You did it in {moves} moves! <span className="text-amber-500">+{earned} ⭐</span>
            </p>
            <button
              type="button"
              onClick={restart}
              className={`mt-2 px-6 py-2 rounded-full font-bold text-white shadow-lg active:scale-95 ${theme.button}`}
            >
              Play again 🔄
            </button>
          </div>
        ) : (
          <button type="button" onClick={restart} className={`text-sm font-semibold underline ${theme.mutedText}`}>
            Shuffle cards
          </button>
        )}
      </div>
    </Card>
  );
};

export default MemoryGame;

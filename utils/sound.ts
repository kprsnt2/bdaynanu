/** Tiny synthesized sound effects (Web Audio) — no audio files needed. */

const MUTE_KEY = 'bday-bash:muted';

let muted = (() => {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
})();

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (muted) return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface NoteOptions {
  type?: OscillatorType;
  volume?: number;
  slideTo?: number;
}

function note(ac: AudioContext, freq: number, at: number, dur: number, opts: NoteOptions = {}) {
  const { type = 'sine', volume = 0.15, slideTo } = opts;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

const play = (fn: (ac: AudioContext, t: number) => void) => {
  const ac = audio();
  if (ac) fn(ac, ac.currentTime);
};

const arpeggio = (freqs: number[], step: number, dur: number, opts?: NoteOptions) =>
  play((ac, t) => freqs.forEach((f, i) => note(ac, f, t + i * step, dur, opts)));

export const sfx = {
  pop: () => play((ac, t) => note(ac, 900, t, 0.12, { type: 'triangle', slideTo: 180, volume: 0.25 })),
  bonus: () => arpeggio([880, 1175, 1568, 2093], 0.06, 0.15, { type: 'square', volume: 0.06 }),
  flip: () => play((ac, t) => note(ac, 520, t, 0.08, { slideTo: 760, volume: 0.12 })),
  match: () => arpeggio([660, 990], 0.08, 0.16, { type: 'triangle', volume: 0.18 }),
  chime: () => arpeggio([1047, 1319, 1568, 2093], 0.09, 0.35, { volume: 0.15 }),
  win: () => arpeggio([523, 659, 784, 1047, 784, 1047], 0.11, 0.25, { type: 'triangle', volume: 0.2 }),
  levelUp: () => arpeggio([392, 523, 659, 784, 1047, 1319], 0.08, 0.3, { type: 'square', volume: 0.07 }),
  puff: () => play((ac, t) => note(ac, 420, t, 0.3, { slideTo: 90, volume: 0.15 })),
  shake: () => arpeggio([300, 340, 300, 340], 0.12, 0.1, { type: 'triangle', volume: 0.1 }),
};

let songEndsAt = 0;

/** Plays "Happy Birthday to You" (public domain). Returns false if it's already playing or sound is off. */
export function playBirthdaySong(): boolean {
  const ac = audio();
  if (!ac || ac.currentTime < songEndsAt) return false;

  const G4 = 392, A4 = 440, B4 = 493.88, C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99;
  const melody: Array<[number, number]> = [
    [G4, 0.75], [G4, 0.25], [A4, 1], [G4, 1], [C5, 1], [B4, 2],
    [G4, 0.75], [G4, 0.25], [A4, 1], [G4, 1], [D5, 1], [C5, 2],
    [G4, 0.75], [G4, 0.25], [G5, 1], [E5, 1], [C5, 1], [B4, 1], [A4, 2],
    [F5, 0.75], [F5, 0.25], [E5, 1], [C5, 1], [D5, 1], [C5, 3],
  ];
  const beat = 0.42;
  let t = ac.currentTime + 0.05;
  for (const [freq, beats] of melody) {
    note(ac, freq, t, beats * beat * 0.92, { type: 'triangle', volume: 0.22 });
    t += beats * beat;
  }
  songEndsAt = t;
  return true;
}

export const isMuted = () => muted;

export function setMuted(value: boolean) {
  muted = value;
  try {
    window.localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    // ignore
  }
  if (value && ctx) void ctx.suspend();
}

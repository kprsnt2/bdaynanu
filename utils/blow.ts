/**
 * Telling a blow from everything else the microphone hears.
 *
 * Blowing on a phone mic makes a loud, rushing noise with no pitch, whether it sounds
 * hissy or like a deep rumble. Talking, singing and music all have a pitch: the sound
 * wave repeats itself regularly. So a frame counts as "blowing" when it is loud enough
 * AND has no pitch. Pitch is found with the YIN method (de Cheveigné & Kawahara, 2002),
 * looking for any repeat between 75 Hz and 900 Hz, which covers kids', grown-ups' and
 * the app's own song.
 *
 * Tweak the two thresholds below if a real phone is too sensitive or not sensitive enough.
 */

/** Minimum loudness (RMS of samples in -1..1) for a blow. */
export const BLOW_MIN_LOUDNESS = 0.05;
/** How un-repeating the sound must be (0 = perfectly pitched, about 1 = pure noise). */
export const BLOW_MIN_NOISINESS = 0.35;

const MIN_PITCH_HZ = 75;
const MAX_PITCH_HZ = 900;

export interface FrameAnalysis {
  loudness: number;
  /** YIN's best (lowest) normalised difference: near 0 for pitched sound, high for noise. */
  noisiness: number;
}

/** Analyse one frame of microphone samples (from AnalyserNode.getFloatTimeDomainData). */
export function analyseFrame(samples: Float32Array, sampleRate: number): FrameAnalysis {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  const loudness = Math.sqrt(sum / samples.length);

  // Work at roughly 24 kHz to keep this cheap enough to run every animation frame.
  const step = sampleRate > 30000 ? 2 : 1;
  const rate = sampleRate / step;
  const n = Math.floor(samples.length / step);
  const minLag = Math.max(2, Math.floor(rate / MAX_PITCH_HZ));
  const maxLag = Math.min(Math.floor(rate / MIN_PITCH_HZ), Math.floor(n / 2));
  const width = n - maxLag;

  let running = 0;
  let best = Infinity;
  for (let lag = 1; lag <= maxLag; lag++) {
    // Every other pair is plenty to compare the wave with its shifted self, at half the cost.
    let diff = 0;
    for (let j = 0; j < width; j += 2) {
      const d = samples[j * step] - samples[(j + lag) * step];
      diff += d * d;
    }
    running += diff;
    // Cumulative-mean-normalised difference: dips toward 0 at the period of a pitched sound.
    const normalised = running > 0 ? (diff * lag) / running : 1;
    if (lag >= minLag && normalised < best) best = normalised;
  }

  return { loudness, noisiness: Number.isFinite(best) ? best : 1 };
}

export const isBlowing = ({ loudness, noisiness }: FrameAnalysis) =>
  loudness >= BLOW_MIN_LOUDNESS && noisiness >= BLOW_MIN_NOISINESS;

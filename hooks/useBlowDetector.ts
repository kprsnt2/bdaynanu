import { useCallback, useEffect, useRef, useState } from 'react';
import { analyseFrame, isBlowing } from '../utils/blow';

export type MicState = 'off' | 'starting' | 'listening' | 'blocked';

/** Microphones need a secure (https) page and a browser that supports them. */
export const micSupported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

/** Checks per second: plenty to feel instant, and easy on phones. */
const CHECK_EVERY_MS = 30;

type OnFrame = (blowing: boolean, loudness: number, elapsedMs: number) => void;

/**
 * Listens to the microphone and reports, about 30 times a second, whether someone is blowing.
 * Audio is analysed on the device only — nothing is recorded or sent anywhere.
 */
export function useBlowDetector(onFrame: OnFrame) {
  const [state, setState] = useState<MicState>('off');
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;
  const session = useRef<{ cancelled: boolean; stop: () => void } | null>(null);

  const stop = useCallback(() => {
    if (session.current) {
      session.current.cancelled = true;
      session.current.stop();
      session.current = null;
    }
    setState('off');
  }, []);

  const start = useCallback(async () => {
    if (!micSupported || session.current) return;
    // Phones only let audio start inside a tap, so create the audio context before awaiting anything.
    const Ctor =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      setState('blocked');
      return;
    }
    const ac = new Ctor();
    const current = { cancelled: false, stop: () => void ac.close() };
    session.current = current;
    setState('starting');

    let stream: MediaStream;
    try {
      // Raw sound: the phone's noise filters would otherwise remove the "whoosh" of a blow.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch {
      void ac.close();
      if (session.current === current) session.current = null;
      if (!current.cancelled) setState('blocked');
      return;
    }
    if (current.cancelled) {
      // Stopped (or the page moved on) while the permission prompt was open.
      stream.getTracks().forEach((t) => t.stop());
      void ac.close();
      return;
    }

    void ac.resume();
    const analyser = ac.createAnalyser();
    analyser.fftSize = 2048;
    ac.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);

    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const elapsed = now - last;
      if (elapsed < CHECK_EVERY_MS) return;
      last = now;
      analyser.getFloatTimeDomainData(samples);
      const result = analyseFrame(samples, ac.sampleRate);
      onFrameRef.current(isBlowing(result), result.loudness, Math.min(elapsed, 100));
    };
    frame = requestAnimationFrame(loop);

    current.stop = () => {
      cancelAnimationFrame(frame);
      stream.getTracks().forEach((t) => t.stop());
      void ac.close();
    };
    setState('listening');
  }, []);

  // Always switch the microphone off when leaving.
  useEffect(
    () => () => {
      if (session.current) {
        session.current.cancelled = true;
        session.current.stop();
        session.current = null;
      }
    },
    [],
  );

  return { state, start, stop };
}

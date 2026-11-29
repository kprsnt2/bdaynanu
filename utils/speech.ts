import { isMuted } from './sound';

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Says text out loud (great for little ones who can't read yet), skipping the emoji.
 * Respects the mute button unless `force` is set (e.g. the kid tapped "Read it to me").
 */
export function say(text: string, force = false) {
  if (!canSpeak || (!force && isMuted())) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, ''));
  utterance.rate = 0.95;
  utterance.pitch = 1.15;
  window.speechSynthesis.speak(utterance);
}

/**
 * Phones only allow speech that a tap started. Call this during a tap when something will
 * be read aloud a little later (e.g. after an animation), so it isn't silently blocked.
 */
export function primeSpeech() {
  if (!canSpeak) return;
  const silent = new SpeechSynthesisUtterance(' ');
  silent.volume = 0;
  window.speechSynthesis.speak(silent);
}

export const stopSpeaking = () => {
  if (canSpeak) window.speechSynthesis.cancel();
};

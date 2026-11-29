import { isNativeApp } from './native';
import { isMuted } from './sound';

const webSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** In the Android app the tablet's own text-to-speech is used (the app's web view has none). */
export const canSpeak = isNativeApp || webSpeech;

const nativeVoice = () => import('@capacitor-community/text-to-speech').then((m) => m.TextToSpeech);

/** Emoji would be read out by name ("smiling face"), so leave them out. */
const withoutEmoji = (text: string) => text.replace(/\p{Extended_Pictographic}|️|‍/gu, '');

/**
 * Says text out loud (great for little ones who can't read yet), skipping the emoji.
 * Respects the mute button unless `force` is set (e.g. the kid tapped "Read it to me").
 */
export function say(text: string, force = false) {
  if (!canSpeak || (!force && isMuted())) return;
  const words = withoutEmoji(text);
  if (isNativeApp) {
    nativeVoice()
      .then(async (voice) => {
        await voice.stop().catch(() => undefined);
        await voice.speak({ text: words, lang: 'en-US', rate: 0.95, pitch: 1.15, volume: 1 });
      })
      .catch(() => undefined);
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(words);
  utterance.rate = 0.95;
  utterance.pitch = 1.15;
  window.speechSynthesis.speak(utterance);
}

/**
 * Phones' browsers only allow speech that a tap started. Call this during a tap when something
 * will be read aloud a little later (e.g. after an animation), so it isn't silently blocked.
 * (Not needed in the Android app.)
 */
export function primeSpeech() {
  if (!webSpeech || isNativeApp) return;
  const silent = new SpeechSynthesisUtterance(' ');
  silent.volume = 0;
  window.speechSynthesis.speak(silent);
}

export const stopSpeaking = () => {
  if (isNativeApp) {
    nativeVoice()
      .then((voice) => voice.stop())
      .catch(() => undefined);
  } else if (webSpeech) {
    window.speechSynthesis.cancel();
  }
};

import type { GoogleGenAI } from '@google/genai';
import type { Kid } from '../config/kids';
import type { Theme } from '../config/themes';
import { ordinal } from '../utils/dates';

const MODEL = 'gemini-flash-latest';

const API_KEY: string | undefined = (() => {
  try {
    return process.env.API_KEY || undefined;
  } catch {
    return undefined;
  }
})();

let client: Promise<GoogleGenAI | null> | null = null;

/**
 * Loaded lazily so the page still works (with built-in stories and gifts)
 * when no API key is set — the SDK throws on startup in the browser without one.
 */
function getClient(): Promise<GoogleGenAI | null> {
  if (!API_KEY) return Promise.resolve(null);
  client ??= import('@google/genai')
    .then(({ GoogleGenAI }) => new GoogleGenAI({ apiKey: API_KEY }))
    .catch((error) => {
      console.error('Could not load Gemini:', error);
      return null;
    });
  return client;
}

async function ask(prompt: string): Promise<string | null> {
  try {
    const ai = await getClient();
    if (!ai) return null;
    const response = await ai.models.generateContent({ model: MODEL, contents: prompt });
    return response.text?.trim() || null;
  } catch (error) {
    console.error('Gemini request failed:', error);
    return null;
  }
}

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

/** Little ones (4 and under) get very simple words and fun sounds. */
const isToddler = (age?: number) => age !== undefined && age <= 4;

function offlineStory(kid: Kid, theme: Theme, age?: number): string {
  const name = kid.name;
  const shout = name.toUpperCase();
  const happy = age ? `Happy ${ordinal(age)} birthday` : 'Happy birthday';

  if (theme.pronoun === 'he') {
    return pick([
      `🏎️ VROOM VROOM! On the morning of his birthday, ${name} found a shiny racing car in the garden — and it could TALK! "${happy}, ${name}! Ready for the Birthday Grand Prix?" 🎉\n\n${name} zoomed around the track, past giraffes 🦒 and over a bridge made of chocolate 🍫. At the station, a super-fast bullet train 🚄 was waiting to race him. 3… 2… 1… GO! It was neck and neck — but ${name} crossed the finish line first! 🏁\n\nThe crowd cheered "HAPPY BIRTHDAY ${shout}!" and handed him the biggest golden trophy ever 🏆 — filled with birthday cake! 🎂`,
      `🚒 DING DING! The birthday fire truck pulled up with its lights flashing. "We need a brave captain today!" said the fire chief. "${happy}, ${name}!" 🎉\n\n${name} drove through Balloon City 🎈, rescued a kitten stuck on a candy-cane lamp post 🐱, and sprayed rainbow bubbles all over the park 🌈. Then a steam train 🚂 chugged up carrying a mountain of presents 🎁 with ${name}'s name on every single one!\n\nEveryone cheered "HOORAY FOR ${shout}!" 🥳`,
    ]);
  }
  return pick([
    `🧸 Wake up, ${name}! It's your birthday! Teddy gave you a big, soft hug. 🤗\n\nToot toot! 🚂 A pink choo-choo train came to the door. "All aboard!" Teddy, Bunny 🐰 and Puppy 🐶 jumped on with ${name}. Choo-choo! Choo-choo!\n\nThe train stopped at a park full of balloons 🎈 and a big birthday cake 🎂. "${happy}, ${name}!" everyone sang. ${name} blew the candles — whoosh! 💨 Then everyone had a big cuddle. 💖`,
    `🚒 Nee-naw, nee-naw! A shiny fire truck came down the street. "We're here for ${name}'s birthday!" said the friendly firefighter. 👩‍🚒\n\n${name} climbed up with her teddy 🧸 and rang the big bell — DING DING! 🔔 The fire truck sprayed bubbles everywhere, and all the soft toys danced. 🐰🐻🐱\n\n"${happy}, ${name}!" Then they all went home for cake 🎂 and big birthday hugs. 🤗💖`,
  ]);
}

export async function generateBirthdayStory(kid: Kid, theme: Theme, age?: number): Promise<string> {
  const style = isToddler(age)
    ? `This is for a toddler, so use very simple words and short sentences (max 100 words), and fun sounds like "choo-choo", "nee-naw" and "whoosh".`
    : 'Use simple language (max 150 words).';
  const prompt = `
    Write a short, exciting, and magical birthday story for a kid named ${kid.name}${age ? ` who is turning ${age} years old` : ''}.
    ${kid.name} loves ${kid.loves}. Use "${theme.pronoun}" pronouns.
    The story should be about ${kid.name} as ${theme.storyStyle}.
    ${style} Use lots of emojis and make it sound super enthusiastic!
  `;
  return (await ask(prompt)) ?? offlineStory(kid, theme, age);
}

export async function generateMysteryGift(kid: Kid, theme: Theme): Promise<string> {
  const prompt = `
    Invent a fun, imaginary, magical birthday gift for a kid named ${kid.name} who loves ${kid.loves}.
    The gift MUST be connected to one of those things.
    Examples: ${theme.giftExamples.map((g) => `"${g}"`).join(', ')}.
    Reply with only the gift: 1 short sentence, funny and exciting, ending with 1-2 emojis.
  `;
  const gift = await ask(prompt);
  return gift ? gift.replace(/^["“]|["”]$/g, '') : pick(theme.offlineGifts);
}

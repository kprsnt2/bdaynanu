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

function offlineStory(kid: Kid, theme: Theme, age?: number): string {
  const name = kid.name;
  const shout = name.toUpperCase();
  const happy = age ? `Happy ${ordinal(age)} birthday` : 'Happy birthday';

  if (theme.pronoun === 'he') {
    return pick([
      `🚗 One morning, ${name} found a shiny red race car in the garden — and it could TALK! "${happy}, ${name}!" it beeped. 🎉\n\nThey zoomed past giraffes 🦒, over a bridge made of chocolate 🍫, and up a mountain where a giant rocket 🚀 was waiting. ${name} pressed the big green button — WHOOSH! — all the way to the Moon 🌙, where the stars spelled out "HAPPY BIRTHDAY ${shout}!" ✨\n\nFriendly aliens 👽 brought the biggest cake in the galaxy 🎂, and ${name} shared a slice with everyone. What a brave, kind hero! 🦸`,
      `🚒 DING DING! The birthday fire truck pulled up with its lights flashing. "We need a brave captain today!" said the firefighter. "${happy}, ${name}!" 🎉\n\n${name} drove through Balloon City 🎈, rescued a kitten stuck on a candy-cane lamp post 🐱, and sprayed rainbow bubbles all over the park 🌈. Then a train 🚂 chugged up carrying a mountain of presents 🎁 with ${name}'s name on every single one!\n\nEveryone cheered "HOORAY FOR ${shout}!" 🥳`,
    ]);
  }
  return pick([
    `🦄 One sparkly morning, a rainbow unicorn named Twinkle tapped on ${name}'s window. "${happy}, ${name}! The Fairy Queen is throwing you a party!" 🎉\n\nThey galloped across a rainbow 🌈 to a castle made of cupcakes 🧁. Butterflies 🦋 danced, flowers 🌸 sang, and the Fairy Queen gave ${name} a tiara 👑 that glowed every time she laughed.\n\nEveryone cheered "HAPPY BIRTHDAY ${shout}!" ✨ It was the most magical day ever! 💖`,
    `🧚 A tiny fairy floated down on a dandelion and whispered, "${happy}, ${name}! You've been chosen to grant three birthday wishes!" ✨\n\n${name} waved her magic wand 🪄 — and the garden turned into a candy forest 🍭! Then the clouds became soft pink pillows ☁️, and a dolphin 🐬 splashed by to deliver a strawberry cake 🍓🎂.\n\nFor the last wish, ${name} wished for everyone to have a happy day too. "What a kind princess!" sang the birds. 🐦💖`,
  ]);
}

export async function generateBirthdayStory(kid: Kid, theme: Theme, age?: number): Promise<string> {
  const prompt = `
    Write a short, exciting, and magical birthday story (max 150 words) for a kid named ${kid.name}${age ? ` who is turning ${age} years old` : ''}.
    ${kid.name} loves ${kid.loves}. Use "${theme.pronoun}" pronouns.
    The story should be about ${kid.name} as ${theme.storyStyle}.
    Use simple language, lots of emojis, and make it sound super enthusiastic!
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

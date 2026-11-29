import type { ThemeName } from './kids';

export interface Sticker {
  id: string;
  emoji: string;
  name: string;
}

export interface Theme {
  pronoun: 'he' | 'she';
  // Tailwind class strings
  pageBg: string;
  titleGradient: string;
  heading: string;
  accentText: string;
  mutedText: string;
  cardBorder: string;
  softPanel: string;
  button: string;
  digitBorder: string;
  digitText: string;
  chipActive: string;
  progressFill: string;
  track: string;
  trackFill: string;
  /** Draws a dashed centre line so the journey track looks like a road. */
  roadLine: boolean;
  cakeTop: string;
  cakeBottom: string;
  // Emoji + colours
  heroEmoji: string;
  goalEmoji: string;
  bonusEmoji: string;
  journeyName: string;
  ageBadge: string;
  decor: string[];
  balloonColors: string[];
  confettiColors: string[];
  stickers: Sticker[];
  memoryIcons: string[];
  levelTitles: string[];
  // Words
  wizardTitle: string;
  wizardIntro: string;
  storyStyle: string;
  giftTitle: string;
  giftExamples: string[];
  offlineGifts: string[];
}

/** Bonus sticker that can only be found in the daily box on the birthday itself. */
export const BIRTHDAY_STICKER: Sticker = { id: 'bday', emoji: '🎂', name: 'Birthday Star' };

const boy: Theme = {
  pronoun: 'he',
  pageBg: 'bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100',
  titleGradient: 'from-blue-600 via-cyan-500 to-emerald-500',
  heading: 'text-blue-700',
  accentText: 'text-blue-600',
  mutedText: 'text-slate-600',
  cardBorder: 'border-sky-200',
  softPanel: 'bg-sky-50 border-sky-200',
  button: 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600',
  digitBorder: 'border-blue-400',
  digitText: 'text-blue-600',
  chipActive: 'bg-blue-500 border-blue-300 text-white',
  progressFill: 'bg-gradient-to-r from-cyan-400 to-blue-500',
  track: 'bg-slate-400',
  trackFill: 'bg-slate-600',
  roadLine: true,
  cakeTop: 'bg-sky-300',
  cakeBottom: 'bg-blue-400',
  heroEmoji: '🚗',
  goalEmoji: '🏁',
  bonusEmoji: '🚀',
  journeyName: 'Road trip',
  ageBadge: 'Birthday Champ 🏆',
  decor: ['☁️', '⭐', '✈️', '☁️', '🚀', '🌟'],
  balloonColors: ['#3B82F6', '#06B6D4', '#10B981', '#F97316', '#EF4444', '#6366F1', '#22C55E'],
  confettiColors: ['#3B82F6', '#06B6D4', '#10B981', '#FACC15', '#EF4444', '#F97316'],
  stickers: [
    { id: 'race-car', emoji: '🏎️', name: 'Race Car' },
    { id: 'car', emoji: '🚗', name: 'Red Car' },
    { id: 'taxi', emoji: '🚕', name: 'Taxi' },
    { id: 'jeep', emoji: '🚙', name: 'Jeep' },
    { id: 'bus', emoji: '🚌', name: 'School Bus' },
    { id: 'police', emoji: '🚓', name: 'Police Car' },
    { id: 'ambulance', emoji: '🚑', name: 'Ambulance' },
    { id: 'fire-truck', emoji: '🚒', name: 'Fire Truck' },
    { id: 'truck', emoji: '🚚', name: 'Delivery Truck' },
    { id: 'big-rig', emoji: '🚛', name: 'Big Rig' },
    { id: 'pickup', emoji: '🛻', name: 'Pickup Truck' },
    { id: 'tractor', emoji: '🚜', name: 'Tractor' },
    { id: 'steam-train', emoji: '🚂', name: 'Steam Train' },
    { id: 'bullet-train', emoji: '🚄', name: 'Bullet Train' },
    { id: 'helicopter', emoji: '🚁', name: 'Helicopter' },
    { id: 'plane', emoji: '✈️', name: 'Jet Plane' },
    { id: 'rocket', emoji: '🚀', name: 'Rocket' },
    { id: 'ufo', emoji: '🛸', name: 'UFO' },
    { id: 'ship', emoji: '🚢', name: 'Big Ship' },
    { id: 'sailboat', emoji: '⛵', name: 'Sailboat' },
    { id: 'speedboat', emoji: '🚤', name: 'Speedboat' },
    { id: 'motorbike', emoji: '🏍️', name: 'Motorbike' },
    { id: 'bicycle', emoji: '🚲', name: 'Bicycle' },
    { id: 'scooter', emoji: '🛴', name: 'Scooter' },
  ],
  memoryIcons: ['🚗', '🚒', '🚀', '🚂', '✈️', '🚜', '🚁', '🚓', '🏍️', '🚢'],
  levelTitles: [
    'Little Driver', 'Road Explorer', 'Speedy Racer', 'Train Conductor', 'Fire Truck Hero',
    'Jet Pilot', 'Turbo Champion', 'Rocket Captain', 'Space Explorer', 'Galaxy Commander',
  ],
  wizardTitle: '🧙 The Birthday Wizard',
  wizardIntro: 'Ask the wizard for a zooming adventure story about',
  storyStyle: 'a brave hero on a zooming, vroom-vroom birthday adventure',
  giftTitle: '🎁 Mystery Garage',
  giftExamples: [
    'A rainbow-colored monster truck that jumps over clouds',
    'A super-fast train that delivers endless ice cream',
    'A school bus that transforms into a submarine',
  ],
  offlineGifts: [
    'A monster truck with rainbow wheels that bounces over clouds! 🚚🌈',
    'A flying school bus that only stops at ice cream shops! 🚌🍦',
    'A rocket-powered skateboard with a cup holder for juice! 🛹🚀',
    'A fire truck that sprays bubbles instead of water! 🚒✨',
    'A tiny submarine that fits in the bathtub and finds treasure! 🐠💰',
    'A giant golden monster truck that honks a birthday song! 🚚🎵',
  ],
};

const girl: Theme = {
  pronoun: 'she',
  pageBg: 'bg-gradient-to-b from-pink-200 via-fuchsia-100 to-purple-200',
  titleGradient: 'from-pink-500 via-fuchsia-500 to-purple-500',
  heading: 'text-pink-600',
  accentText: 'text-fuchsia-600',
  mutedText: 'text-purple-700',
  cardBorder: 'border-pink-200',
  softPanel: 'bg-pink-50 border-pink-200',
  button: 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600',
  digitBorder: 'border-pink-400',
  digitText: 'text-pink-500',
  chipActive: 'bg-pink-500 border-pink-300 text-white',
  progressFill: 'bg-gradient-to-r from-pink-400 to-purple-500',
  track: 'bg-gradient-to-r from-pink-100 via-yellow-50 to-sky-100',
  trackFill: 'bg-gradient-to-r from-rose-300 via-yellow-200 to-violet-300',
  roadLine: false,
  cakeTop: 'bg-pink-300',
  cakeBottom: 'bg-fuchsia-400',
  heroEmoji: '🦄',
  goalEmoji: '🏰',
  bonusEmoji: '🦄',
  journeyName: 'Rainbow ride',
  ageBadge: 'Birthday Princess 👑',
  decor: ['✨', '🦋', '🌸', '💖', '✨', '🌷'],
  balloonColors: ['#EC4899', '#F472B6', '#A855F7', '#C084FC', '#FB7185', '#F9A8D4', '#FDE68A'],
  confettiColors: ['#EC4899', '#F472B6', '#A855F7', '#FDE68A', '#FB7185', '#C084FC'],
  stickers: [
    { id: 'unicorn', emoji: '🦄', name: 'Unicorn' },
    { id: 'butterfly', emoji: '🦋', name: 'Butterfly' },
    { id: 'rainbow', emoji: '🌈', name: 'Rainbow' },
    { id: 'crown', emoji: '👑', name: 'Crown' },
    { id: 'fairy', emoji: '🧚', name: 'Fairy' },
    { id: 'mermaid', emoji: '🧜‍♀️', name: 'Mermaid' },
    { id: 'castle', emoji: '🏰', name: 'Castle' },
    { id: 'wand', emoji: '🪄', name: 'Magic Wand' },
    { id: 'blossom', emoji: '🌸', name: 'Cherry Blossom' },
    { id: 'tulip', emoji: '🌷', name: 'Tulip' },
    { id: 'hibiscus', emoji: '🌺', name: 'Flower' },
    { id: 'bow', emoji: '🎀', name: 'Pink Bow' },
    { id: 'heart', emoji: '💖', name: 'Sparkle Heart' },
    { id: 'star', emoji: '🌟', name: 'Shining Star' },
    { id: 'moon', emoji: '🌙', name: 'Moon' },
    { id: 'diamond', emoji: '💎', name: 'Diamond' },
    { id: 'strawberry', emoji: '🍓', name: 'Strawberry' },
    { id: 'cupcake', emoji: '🧁', name: 'Cupcake' },
    { id: 'lollipop', emoji: '🍭', name: 'Lollipop' },
    { id: 'ice-cream', emoji: '🍦', name: 'Ice Cream' },
    { id: 'kitty', emoji: '🐱', name: 'Kitty' },
    { id: 'bunny', emoji: '🐰', name: 'Bunny' },
    { id: 'swan', emoji: '🦢', name: 'Swan' },
    { id: 'dolphin', emoji: '🐬', name: 'Dolphin' },
  ],
  memoryIcons: ['🦄', '🦋', '🌈', '👑', '🧚', '🧁', '🌸', '🐰', '💎', '🍭'],
  levelTitles: [
    'Little Sparkle', 'Flower Friend', 'Butterfly Buddy', 'Rainbow Maker', 'Fairy Helper',
    'Star Dancer', 'Unicorn Rider', 'Castle Princess', 'Magic Queen', 'Queen of Rainbows',
  ],
  wizardTitle: '🧚 The Birthday Fairy',
  wizardIntro: 'Ask the fairy for a sparkly, magical story about',
  storyStyle: 'a brave, kind princess on a sparkly, magical birthday adventure',
  giftTitle: '🎁 Magic Gift Box',
  giftExamples: [
    'A glitter unicorn that flies you to a cupcake castle',
    'A rainbow slide from your bedroom all the way up to the clouds',
    'A magic wand that turns puddles into strawberry milkshakes',
  ],
  offlineGifts: [
    'A unicorn that sneezes glitter and gives free piggyback rides! 🦄✨',
    'A castle made of cupcakes with a strawberry milkshake moat! 🏰🧁',
    'A magic wand that turns broccoli into candy floss! 🪄🍭',
    'A butterfly umbrella that lets you float like a fairy! 🦋☂️',
    'A pet kitten with tiny wings that sings lullabies! 🐱🎶',
    'A crown that makes every song you sing sound like a pop star! 👑🎤',
  ],
};

export const THEMES: Record<ThemeName, Theme> = { boy, girl };

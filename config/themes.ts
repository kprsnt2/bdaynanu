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
  /** Drawn on top of the journey track: a dashed road line or train rails. */
  trackStyle: 'road' | 'rails';
  cakeTop: string;
  cakeBottom: string;
  // Emoji + colours
  /** Header, name chip and browser tab icon. */
  heroEmoji: string;
  /** Rides along the journey track toward the goal. */
  rideEmoji: string;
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
  /** The racing game. */
  racer: {
    title: string;
    help: string;
    /** The player's vehicle, drawn top-down (see utils/sprites.ts). */
    sprite: 'race-car' | 'train';
    treats: string[];
    bonus: string;
    obstacles: string[];
    ground: 'road' | 'rails';
    groundColor: string;
    edgeColor: string;
    lineColor: string;
  };
  /** The hide-and-find game. */
  hide: {
    title: string;
    help: string;
    toys: Sticker[];
    coverEmoji: string;
  };
  /** The fire truck game. */
  fire: {
    title: string;
    help: string;
    buildings: string[];
  };
  /** Colouring book pictures, by id (see config/coloring.ts). */
  coloringPictures: string[];
}

/** Bonus sticker that can only be found in the daily box on the birthday itself. */
export const BIRTHDAY_STICKER: Sticker = { id: 'bday', emoji: '🎂', name: 'Birthday Cake' };

/** Nanu — racing cars, trains, bullet trains and fire trucks. */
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
  trackStyle: 'road',
  cakeTop: 'bg-sky-300',
  cakeBottom: 'bg-blue-400',
  heroEmoji: '🏎️',
  rideEmoji: '🏎️',
  goalEmoji: '🏁',
  bonusEmoji: '🚒',
  journeyName: 'Race',
  ageBadge: 'Birthday Champ 🏆',
  decor: ['☁️', '⭐', '🚄', '☁️', '🏁', '🌟'],
  balloonColors: ['#3B82F6', '#06B6D4', '#10B981', '#F97316', '#EF4444', '#6366F1', '#22C55E'],
  confettiColors: ['#3B82F6', '#06B6D4', '#10B981', '#FACC15', '#EF4444', '#F97316'],
  stickers: [
    { id: 'race-car', emoji: '🏎️', name: 'Racing Car' },
    { id: 'car', emoji: '🚗', name: 'Red Car' },
    { id: 'police', emoji: '🚓', name: 'Police Car' },
    { id: 'taxi', emoji: '🚕', name: 'Taxi' },
    { id: 'jeep', emoji: '🚙', name: 'Jeep' },
    { id: 'pickup', emoji: '🛻', name: 'Pickup Truck' },
    { id: 'bus', emoji: '🚌', name: 'School Bus' },
    { id: 'ambulance', emoji: '🚑', name: 'Ambulance' },
    { id: 'fire-truck', emoji: '🚒', name: 'Fire Truck' },
    { id: 'firefighter', emoji: '🧑‍🚒', name: 'Firefighter' },
    { id: 'siren', emoji: '🚨', name: 'Siren' },
    { id: 'extinguisher', emoji: '🧯', name: 'Fire Extinguisher' },
    { id: 'steam-train', emoji: '🚂', name: 'Steam Train' },
    { id: 'bullet-train', emoji: '🚄', name: 'Bullet Train' },
    { id: 'super-bullet', emoji: '🚅', name: 'Super Bullet Train' },
    { id: 'train', emoji: '🚆', name: 'Express Train' },
    { id: 'metro', emoji: '🚇', name: 'Metro' },
    { id: 'monorail', emoji: '🚝', name: 'Monorail' },
    { id: 'mountain-train', emoji: '🚞', name: 'Mountain Train' },
    { id: 'tram', emoji: '🚋', name: 'Tram' },
    { id: 'traffic-light', emoji: '🚦', name: 'Traffic Light' },
    { id: 'fuel', emoji: '⛽', name: 'Fuel Pump' },
    { id: 'flag', emoji: '🏁', name: 'Finish Flag' },
    { id: 'trophy', emoji: '🏆', name: 'Race Trophy' },
  ],
  memoryIcons: ['🏎️', '🚗', '🚒', '🚂', '🚄', '🚓', '🚑', '🚌', '🚕', '🧑‍🚒'],
  levelTitles: [
    'Little Driver', 'Road Explorer', 'Train Conductor', 'Fire Truck Helper', 'Speedy Racer',
    'Bullet Train Driver', 'Fire Chief', 'Race Car Champion', 'Grand Prix Star', 'Speed Legend',
  ],
  wizardTitle: '🧙 The Birthday Wizard',
  wizardIntro: 'Ask the wizard for a zooming adventure story about',
  storyStyle: 'a brave hero on a zooming birthday adventure with racing cars, fire trucks and super-fast bullet trains',
  giftTitle: '🎁 Mystery Garage',
  giftExamples: [
    'A racing car with rocket boosters that wins every race by a mile',
    'A bullet train that delivers endless ice cream',
    'A fire truck whose ladder reaches all the way to the clouds',
  ],
  offlineGifts: [
    'A bullet train that zooms you to the beach in 3 seconds flat! 🚄💨',
    'A racing car with turbo boosters and a cup holder for juice! 🏎️🔥',
    'A fire truck that sprays bubbles instead of water! 🚒✨',
    'A train set so big it goes all around the house — and through the fridge! 🚂🍦',
    'A police car whose siren plays your favourite songs! 🚓🎶',
    'A golden racing car that honks a birthday song! 🏎️🎵',
  ],
  racer: {
    title: '🏁 Star Racer',
    help: 'Tap the left or right side (or use the arrow keys) to switch lanes. Grab ⭐ and 🏆, dodge 🚧 and 🛢️!',
    sprite: 'race-car',
    treats: ['⭐'],
    bonus: '🏆',
    obstacles: ['🚧', '🛢️'],
    ground: 'road',
    groundColor: '#475569',
    edgeColor: '#22C55E',
    lineColor: 'rgba(255, 255, 255, 0.85)',
  },
  hide: {
    title: '🚦 Garage Shuffle',
    help: 'Watch which garage the vehicle hides in, follow it while they shuffle, then pick the right one!',
    toys: [
      { id: 'fire-truck', emoji: '🚒', name: 'fire truck' },
      { id: 'race-car', emoji: '🏎️', name: 'racing car' },
      { id: 'bullet-train', emoji: '🚄', name: 'bullet train' },
      { id: 'police', emoji: '🚓', name: 'police car' },
      { id: 'steam-train', emoji: '🚂', name: 'steam train' },
    ],
    coverEmoji: '🏁',
  },
  fire: {
    title: '🚒 Fire Rescue',
    help: 'Tap a burning building to spray it. Big fires need more sprays, and fires left too long spread! Tap the 🚰 hydrant to refill your tank. Don\'t let 4 burn at once!',
    buildings: ['🏠', '🏢', '🏫', '🏪', '🏥', '🏦'],
  },
  coloringPictures: ['race-car', 'fire-truck', 'train', 'cake'],
};

/** Boochi — pink and cuddly: soft toys, choo-choo trains and fire trucks. */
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
  trackStyle: 'rails',
  cakeTop: 'bg-pink-300',
  cakeBottom: 'bg-fuchsia-400',
  heroEmoji: '🧸',
  rideEmoji: '🚂',
  goalEmoji: '🏰',
  bonusEmoji: '🧸',
  journeyName: 'Choo-choo ride',
  ageBadge: 'Birthday Princess 👑',
  decor: ['✨', '💖', '🌸', '🎀', '🧸', '🌈'],
  balloonColors: ['#EC4899', '#F472B6', '#A855F7', '#C084FC', '#FB7185', '#F9A8D4', '#FDE68A'],
  confettiColors: ['#EC4899', '#F472B6', '#A855F7', '#FDE68A', '#FB7185', '#C084FC'],
  stickers: [
    { id: 'teddy', emoji: '🧸', name: 'Teddy Bear' },
    { id: 'bunny', emoji: '🐰', name: 'Bunny' },
    { id: 'puppy', emoji: '🐶', name: 'Puppy' },
    { id: 'kitty', emoji: '🐱', name: 'Kitty' },
    { id: 'panda', emoji: '🐼', name: 'Panda' },
    { id: 'koala', emoji: '🐨', name: 'Koala' },
    { id: 'chick', emoji: '🐥', name: 'Baby Chick' },
    { id: 'unicorn', emoji: '🦄', name: 'Unicorn' },
    { id: 'elephant', emoji: '🐘', name: 'Elephant' },
    { id: 'piggy', emoji: '🐷', name: 'Piggy' },
    { id: 'duck', emoji: '🦆', name: 'Ducky' },
    { id: 'bottle', emoji: '🍼', name: 'Baby Bottle' },
    { id: 'carousel', emoji: '🎠', name: 'Carousel Horse' },
    { id: 'balloon', emoji: '🎈', name: 'Balloon' },
    { id: 'bow', emoji: '🎀', name: 'Pink Bow' },
    { id: 'heart', emoji: '💖', name: 'Sparkly Heart' },
    { id: 'flower', emoji: '🌸', name: 'Flower' },
    { id: 'rainbow', emoji: '🌈', name: 'Rainbow' },
    { id: 'fire-truck', emoji: '🚒', name: 'Fire Truck' },
    { id: 'firefighter', emoji: '👩‍🚒', name: 'Firefighter' },
    { id: 'train', emoji: '🚂', name: 'Choo-choo Train' },
    { id: 'train-car', emoji: '🚃', name: 'Train Carriage' },
    { id: 'tram', emoji: '🚋', name: 'Tram' },
    { id: 'cupcake', emoji: '🧁', name: 'Cupcake' },
  ],
  memoryIcons: ['🧸', '🚒', '🚂', '🐰', '🐶', '🐱', '🐼', '🦄', '🐥', '🎈'],
  levelTitles: [
    'Little Cuddle Bug', 'Teddy Friend', 'Choo-choo Helper', 'Bunny Buddy', 'Fire Truck Friend',
    'Train Conductor', 'Rainbow Hugger', 'Little Fire Chief', 'Super Snuggler', 'Queen of Cuddles',
  ],
  wizardTitle: '🧚 The Birthday Fairy',
  wizardIntro: 'Ask the fairy for a cuddly bedtime story about',
  storyStyle: 'a happy little princess on a cuddly birthday adventure with her soft toys, a choo-choo train and a shiny fire truck',
  giftTitle: '🎁 Magic Gift Box',
  giftExamples: [
    'A giant pink teddy bear that gives the best hugs and sings lullabies',
    'A choo-choo train that carries all your soft toys to a picnic',
    'A tiny pink fire truck that sprays bubbles',
  ],
  offlineGifts: [
    'A giant pink teddy bear that gives the BEST hugs! 🧸💖',
    'A choo-choo train that takes all your soft toys to a picnic! 🚂🧺',
    'A pink fire truck that sprays bubbles everywhere! 🚒✨',
    'A bunny that hops and sings you to sleep! 🐰🎶',
    'A puppy that plays peek-a-boo and never gets tired! 🐶💕',
    'A rainbow train carriage full of cupcakes! 🚃🧁',
  ],
  racer: {
    title: '🚂 Teddy Train',
    help: 'Tap the left or right side to move the train and catch the teddies!',
    sprite: 'train',
    treats: ['🧸', '🐰', '🐶', '💖'],
    bonus: '🌈',
    obstacles: ['🌧️'],
    ground: 'rails',
    groundColor: '#FCE7F3',
    edgeColor: '#F9A8D4',
    lineColor: '#A855F7',
  },
  hide: {
    title: '🙈 Peek-a-boo!',
    help: 'Watch where the toy hides, then tap the box to find it!',
    toys: [
      { id: 'teddy', emoji: '🧸', name: 'Teddy' },
      { id: 'bunny', emoji: '🐰', name: 'Bunny' },
      { id: 'puppy', emoji: '🐶', name: 'Puppy' },
      { id: 'kitty', emoji: '🐱', name: 'Kitty' },
      { id: 'panda', emoji: '🐼', name: 'Panda' },
      { id: 'chick', emoji: '🐥', name: 'Baby Chick' },
    ],
    coverEmoji: '🎀',
  },
  fire: {
    title: '🚒 Fire Truck Rescue',
    help: 'Nee-naw! Tap the house with the fire to spray water on it!',
    buildings: ['🏠', '🏡', '🏰'],
  },
  coloringPictures: ['teddy', 'cake', 'train', 'fire-truck'],
};

export const THEMES: Record<ThemeName, Theme> = { boy, girl };

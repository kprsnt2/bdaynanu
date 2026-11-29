/**
 * Colouring book pictures. Each region is one closed shape that can be tapped to fill with a
 * colour; `lines` are fixed details drawn on top (eyes, ladder rungs, rails…).
 * Shapes use plain SVG attributes, drawn in order (later shapes sit on top).
 */

type Tag = 'rect' | 'circle' | 'ellipse' | 'path';

export interface Shape {
  tag: Tag;
  attrs: Record<string, string | number>;
}

export interface Region extends Shape {
  id: string;
}

export interface Picture {
  id: string;
  name: string;
  icon: string;
  viewBox: string;
  regions: Region[];
  lines?: Shape[];
  /** Writes the kid's age here (e.g. the number on the racing car). */
  ageLabel?: { x: number; y: number; size: number };
}

const rect = (id: string, x: number, y: number, width: number, height: number, rx = 0): Region => ({
  id,
  tag: 'rect',
  attrs: { x, y, width, height, rx },
});
const circle = (id: string, cx: number, cy: number, r: number): Region => ({ id, tag: 'circle', attrs: { cx, cy, r } });
const ellipse = (id: string, cx: number, cy: number, rx: number, ry: number, transform?: string): Region => ({
  id,
  tag: 'ellipse',
  attrs: transform ? { cx, cy, rx, ry, transform } : { cx, cy, rx, ry },
});
const path = (id: string, d: string): Region => ({ id, tag: 'path', attrs: { d } });
const line = (d: string, fill = 'none'): Shape => ({ tag: 'path', attrs: { d, fill } });
const dot = (cx: number, cy: number, r: number): Shape => ({ tag: 'circle', attrs: { cx, cy, r, fill: '#1F2937' } });

const flame = (id: string, x: number) => path(id, `M${x} 16 Q${x + 12} 30 ${x} 42 Q${x - 12} 30 ${x} 16 Z`);

export const PICTURES: Record<string, Picture> = {
  cake: {
    id: 'cake',
    name: 'Birthday cake',
    icon: '🎂',
    viewBox: '0 0 200 200',
    regions: [
      ellipse('plate', 100, 182, 90, 12),
      rect('bottom', 28, 120, 144, 60, 10),
      path(
        'bottom-icing',
        'M28 132 Q28 120 40 120 H160 Q172 120 172 132 Q166 146 156 134 Q148 146 140 134 Q132 146 124 134 Q116 146 108 134 Q100 146 92 134 Q84 146 76 134 Q68 146 60 134 Q52 146 44 134 Q36 146 28 132 Z',
      ),
      circle('sprinkle-1', 60, 160, 7),
      circle('sprinkle-2', 100, 160, 7),
      circle('sprinkle-3', 140, 160, 7),
      rect('top', 50, 80, 100, 44, 10),
      path(
        'top-icing',
        'M50 92 Q50 80 62 80 H138 Q150 80 150 92 Q144 106 134 94 Q126 106 118 94 Q110 106 100 94 Q92 106 84 94 Q76 106 68 94 Q60 106 50 92 Z',
      ),
      rect('candle-1', 66, 46, 12, 36, 3),
      rect('candle-2', 94, 46, 12, 36, 3),
      rect('candle-3', 122, 46, 12, 36, 3),
      flame('flame-1', 72),
      flame('flame-2', 100),
      flame('flame-3', 128),
    ],
  },

  'fire-truck': {
    id: 'fire-truck',
    name: 'Fire truck',
    icon: '🚒',
    viewBox: '0 0 220 150',
    regions: [
      rect('ladder-stand', 60, 46, 12, 16),
      rect('ladder', 26, 34, 118, 14, 4),
      rect('body', 16, 60, 128, 58, 6),
      rect('door-1', 28, 70, 46, 30, 4),
      rect('door-2', 82, 70, 46, 30, 4),
      path('cab', 'M144 118 V68 Q144 60 152 60 H176 L204 92 V118 Z'),
      path('window', 'M154 68 H174 L194 92 H154 Z'),
      rect('light', 160, 46, 16, 14, 4),
      rect('bumper', 198, 106, 16, 12, 4),
      rect('stripe', 16, 104, 188, 8),
      circle('wheel-1', 50, 122, 20),
      circle('hub-1', 50, 122, 8),
      circle('wheel-2', 172, 122, 20),
      circle('hub-2', 172, 122, 8),
    ],
    lines: [line('M40 34 V48 M55 34 V48 M70 34 V48 M85 34 V48 M100 34 V48 M115 34 V48 M130 34 V48')],
  },

  train: {
    id: 'train',
    name: 'Choo-choo train',
    icon: '🚂',
    viewBox: '0 0 240 160',
    regions: [
      circle('smoke-1', 198, 26, 10),
      circle('smoke-2', 218, 12, 12),
      path('chimney', 'M186 72 V52 H180 V42 H206 V52 H200 V72 Z'),
      rect('carriage', 14, 64, 78, 50, 6),
      rect('carriage-window', 26, 74, 54, 20, 4),
      rect('roof', 98, 40, 62, 10, 4),
      rect('cab', 104, 48, 50, 66, 4),
      rect('cab-window', 114, 58, 30, 22, 4),
      rect('boiler', 150, 72, 64, 42, 10),
      circle('dome', 170, 70, 7),
      path('cow-catcher', 'M212 96 L232 116 H212 Z'),
      circle('wheel-1', 36, 118, 14),
      circle('wheel-2', 70, 118, 14),
      circle('wheel-3', 124, 118, 14),
      circle('wheel-4', 160, 118, 14),
      circle('wheel-5', 196, 118, 14),
    ],
    lines: [line('M92 100 H104'), line('M0 134 H240')],
  },

  teddy: {
    id: 'teddy',
    name: 'Teddy bear',
    icon: '🧸',
    viewBox: '0 0 200 220',
    regions: [
      circle('ear-left', 60, 40, 20),
      circle('ear-right', 140, 40, 20),
      circle('inner-ear-left', 60, 40, 10),
      circle('inner-ear-right', 140, 40, 10),
      ellipse('arm-left', 54, 146, 14, 28, 'rotate(25 54 146)'),
      ellipse('arm-right', 146, 146, 14, 28, 'rotate(-25 146 146)'),
      ellipse('body', 100, 160, 46, 48),
      ellipse('belly', 100, 166, 26, 28),
      ellipse('foot-left', 72, 204, 22, 13),
      ellipse('foot-right', 128, 204, 22, 13),
      circle('head', 100, 76, 44),
      ellipse('muzzle', 100, 94, 20, 15),
      ellipse('nose', 100, 86, 7, 5),
      path('bow-left', 'M100 122 L78 110 V134 Z'),
      path('bow-right', 'M100 122 L122 110 V134 Z'),
      circle('bow-knot', 100, 122, 6),
    ],
    lines: [dot(84, 66, 5), dot(116, 66, 5), line('M92 100 Q100 108 108 100')],
  },

  'race-car': {
    id: 'race-car',
    name: 'Racing car',
    icon: '🏎️',
    viewBox: '0 0 240 140',
    regions: [
      rect('wing-post', 26, 52, 8, 24),
      rect('wing', 12, 44, 36, 10, 3),
      circle('helmet', 142, 50, 13),
      path('body', 'M14 100 Q14 78 40 74 L96 68 L118 54 H170 L182 70 L218 76 Q232 80 232 100 Z'),
      path('window', 'M122 58 H166 L176 70 H116 Z'),
      rect('stripe', 96, 84, 110, 7, 3),
      circle('number', 120, 87, 14),
      circle('wheel-1', 62, 104, 22),
      circle('hub-1', 62, 104, 9),
      circle('wheel-2', 190, 104, 22),
      circle('hub-2', 190, 104, 9),
    ],
    ageLabel: { x: 120, y: 93, size: 17 },
  },
};

export const PALETTE = [
  '#EF4444', // red
  '#F97316', // orange
  '#FACC15', // yellow
  '#22C55E', // green
  '#3B82F6', // blue
  '#A855F7', // purple
  '#EC4899', // pink
  '#FBCFE8', // light pink
  '#8B5A2B', // brown
  '#9CA3AF', // grey
  '#1F2937', // black
  '#FFFFFF', // white (rubber)
];

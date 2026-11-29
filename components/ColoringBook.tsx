import React, { createElement, memo, useRef, useState } from 'react';
import { PALETTE, PICTURES } from '../config/coloring';
import type { Theme } from '../config/themes';
import type { KidProgress, UpdateProgress } from '../hooks/useKidProgress';
import { fireConfetti } from '../utils/confetti';
import { isNativeApp } from '../utils/native';
import { sfx } from '../utils/sound';
import { say } from '../utils/speech';
import Card from './Card';

interface Props {
  theme: Theme;
  kidName: string;
  age?: number;
  coloring: KidProgress['coloring'];
  done: string[];
  update: UpdateProgress;
}

const COMPLETE_STARS = 10;
const BLANK = '#FFFFFF';
const INK = '#1F2937';
/** Paints a surprise colour with every tap. */
const RAINBOW = 'rainbow';

const isColoured = (fill?: string) => !!fill && fill !== BLANK;

/** Tap-to-fill colouring pictures, saved per kid, that can be saved or shared as an image. */
const ColoringBook: React.FC<Props> = ({ theme, kidName, age, coloring, done, update }) => {
  const pictures = theme.coloringPictures.map((id) => PICTURES[id]).filter(Boolean);
  const [pictureId, setPictureId] = useState(pictures[0]?.id ?? 'cake');
  const [color, setColor] = useState(PALETTE[0]);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const picture = PICTURES[pictureId];
  const fills = coloring[pictureId] ?? {};
  const [, , width, height] = picture.viewBox.split(' ').map(Number);

  const paint = (regionId: string) => {
    const value = color === RAINBOW ? PALETTE[Math.floor(Math.random() * (PALETTE.length - 1))] : color;
    sfx.flip();
    const next = { ...fills, [regionId]: value };
    const finishedNow = !done.includes(pictureId) && picture.regions.every((r) => isColoured(next[r.id]));

    update((p) => {
      const pictureFills = { ...(p.coloring[pictureId] ?? {}), [regionId]: value };
      const first = !p.coloringDone.includes(pictureId) && picture.regions.every((r) => isColoured(pictureFills[r.id]));
      return {
        ...p,
        coloring: { ...p.coloring, [pictureId]: pictureFills },
        coloringDone: first ? [...p.coloringDone, pictureId] : p.coloringDone,
        stars: p.stars + (first ? COMPLETE_STARS : 0),
      };
    });

    if (finishedNow) {
      setCelebrate(pictureId);
      sfx.win();
      fireConfetti({ colors: theme.confettiColors, count: 140 });
      say(`Beautiful! You coloured the whole ${picture.name}!`);
    }
  };

  const clear = () => {
    update((p) => ({ ...p, coloring: { ...p.coloring, [pictureId]: {} } }));
    setCelebrate(null);
  };

  /** Turns the picture into a PNG, then shares it (phones and the Android app) or downloads it. */
  const save = async () => {
    const svg = svgRef.current;
    if (!svg || saving) return;
    setSaving(true);
    try {
      const scale = 1080 / width;
      const copy = svg.cloneNode(true) as SVGSVGElement;
      copy.setAttribute('width', String(width * scale));
      copy.setAttribute('height', String(height * scale));
      const image = new Image();
      const loaded = new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
      await loaded;

      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale + 90;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, width * scale, height * scale);
      ctx.fillStyle = INK;
      ctx.font = 'bold 44px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Coloured by ${kidName} ❤️`, canvas.width / 2, canvas.height - 32);

      const fileName = `${kidName}-${picture.id}.png`;
      if (isNativeApp) {
        // The app's web view can't download files: save it, then open Android's share sheet.
        const [{ Filesystem, Directory }, { Share }] = await Promise.all([
          import('@capacitor/filesystem'),
          import('@capacitor/share'),
        ]);
        const { uri } = await Filesystem.writeFile({
          path: fileName,
          data: canvas.toDataURL('image/png').split(',')[1],
          directory: Directory.Cache,
        });
        await Share.share({ title: `${kidName}'s colouring`, files: [uri] });
        return;
      }

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return;
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${kidName}'s colouring` });
      } else {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = file.name;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(link.href), 2000);
      }
    } catch {
      // Share cancelled, or the browser couldn't make the image — nothing to do.
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card theme={theme} className="text-center flex flex-col">
      <h2 className={`text-2xl sm:text-3xl font-bold ${theme.heading}`}>🖍️ Colouring Book</h2>
      <p className={`mt-1 text-sm sm:text-base ${theme.mutedText}`}>
        Pick a colour, then tap the picture to paint it! Finish a picture for +{COMPLETE_STARS} ⭐
      </p>

      <div className="mt-3 flex justify-center gap-2" role="tablist" aria-label="Pictures">
        {pictures.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === pictureId}
            aria-label={p.name}
            onClick={() => {
              setPictureId(p.id);
              setCelebrate(null);
            }}
            className={`relative h-12 w-12 rounded-2xl text-2xl shadow transition active:scale-95 ${
              p.id === pictureId ? `${theme.chipActive} border-2 scale-110` : 'bg-white/80'
            }`}
          >
            {p.icon}
            {done.includes(p.id) && <span className="absolute -right-1 -top-1 text-sm">✅</span>}
          </button>
        ))}
      </div>

      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={picture.viewBox}
        className="mt-4 w-full max-w-sm mx-auto rounded-2xl border-2 border-gray-200 bg-white touch-manipulation select-none"
        role="img"
        aria-label={`${picture.name} to colour`}
      >
        <rect x={0} y={0} width={width} height={height} fill={BLANK} />
        {picture.regions.map((r) =>
          createElement(r.tag, {
            key: r.id,
            ...r.attrs,
            fill: fills[r.id] ?? BLANK,
            stroke: INK,
            strokeWidth: 3,
            strokeLinejoin: 'round',
            onClick: () => paint(r.id),
            style: { cursor: 'pointer', transition: 'fill 0.2s' },
          }),
        )}
        {picture.lines?.map((l, i) =>
          createElement(l.tag, {
            key: `line-${i}`,
            fill: 'none',
            ...l.attrs,
            stroke: INK,
            strokeWidth: 3,
            strokeLinecap: 'round',
            pointerEvents: 'none',
          }),
        )}
        {picture.ageLabel && age !== undefined && (
          <text
            x={picture.ageLabel.x}
            y={picture.ageLabel.y}
            fontSize={picture.ageLabel.size}
            fontWeight="bold"
            fontFamily="Fredoka, sans-serif"
            textAnchor="middle"
            fill={INK}
            pointerEvents="none"
          >
            {age}
          </text>
        )}
      </svg>

      <div className="mt-4 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Colours">
        {PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={color === c}
            aria-label={c === BLANK ? 'White (rubber)' : `Colour ${c}`}
            onClick={() => setColor(c)}
            className={`h-10 w-10 rounded-full border-2 border-white shadow-md transition active:scale-90 ${
              color === c ? 'ring-4 ring-offset-2 ring-gray-700 scale-110' : ''
            }`}
            style={{ backgroundColor: c }}
          >
            {c === BLANK && <span className="text-sm">🧽</span>}
          </button>
        ))}
        <button
          type="button"
          role="radio"
          aria-checked={color === RAINBOW}
          aria-label="Rainbow: a surprise colour every tap"
          onClick={() => setColor(RAINBOW)}
          className={`h-10 w-10 rounded-full border-2 border-white shadow-md text-lg transition active:scale-90 ${
            color === RAINBOW ? 'ring-4 ring-offset-2 ring-gray-700 scale-110' : ''
          }`}
          style={{ background: 'conic-gradient(#EF4444, #FACC15, #22C55E, #3B82F6, #A855F7, #EC4899, #EF4444)' }}
        >
          🌈
        </button>
      </div>

      {celebrate === pictureId && (
        <p className="mt-3 text-lg font-bold text-amber-500 gift-pop">🎉 Beautiful! +{COMPLETE_STARS} ⭐</p>
      )}

      <div className="mt-auto pt-4 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className={`px-6 py-2.5 rounded-full font-bold text-white shadow-lg active:scale-95 disabled:opacity-70 ${theme.button}`}
        >
          {saving ? 'Saving…' : '📤 Save picture'}
        </button>
        <button type="button" onClick={clear} className="px-6 py-2.5 rounded-full font-bold text-gray-700 bg-white shadow-lg active:scale-95">
          🧽 Start again
        </button>
      </div>
    </Card>
  );
};

export default memo(ColoringBook);

import { useEffect, useRef, useState } from 'react';
import { julianDayOf, moons } from './jovian';
import { ART, layoutMoons, type SkyLayout } from './moonLayout';

/** One point of light, cut from the approved art so the drawing keeps its optics exactly. */
const SPRITE = { x: 225, y: 99, half: 30 } as const;
/** Jupiter outshines its moons; it is drawn a little larger, not as a planet's disc. */
const JUPITER_SCALE = 1.45;
/** Relative brightness, from the moons' mean opposition magnitudes (Io 5.0, Europa 5.3,
 *  Ganymede 4.6, Callisto 5.7), compressed so the faintest still reads. */
const GLOW: Record<string, number> = { Jupiter: 1, Io: 0.9, Europa: 0.82, Ganymede: 1, Callisto: 0.74 };
const EVERY_MS = 60_000;

export type MoonsNow = { at: Date; layout: SkyLayout };

async function loadSprite(src: string): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const size = SPRITE.half * 2;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  sprite
    .getContext('2d')
    ?.drawImage(img, SPRITE.x - SPRITE.half, SPRITE.y - SPRITE.half, size, size, 0, 0, size, size);
  return sprite;
}

function paint(canvas: HTMLCanvasElement, sprite: HTMLCanvasElement, layout: SkyLayout): boolean {
  const ctx = canvas.getContext('2d');
  const box = canvas.getBoundingClientRect();
  if (!ctx || box.width === 0) return false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(box.width * dpr);
  canvas.height = Math.round(box.height * dpr);
  const k = canvas.width / ART.w;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'lighter';
  for (const p of layout.points) {
    const size = sprite.width * k * (p.name === 'Jupiter' ? JUPITER_SCALE : 1);
    ctx.globalAlpha = GLOW[p.name] ?? 1;
    ctx.drawImage(sprite, p.x * k - size / 2, p.y * k - size / 2, size, size);
  }
  return true;
}

/**
 * The four points of light, live: Jupiter and its moons where they are as the page is read,
 * redrawn once a minute while the page is visible. No animation between redraws: the sky is
 * still, and changes only because the moons have moved. Until the first drawing succeeds,
 * and if it never does, the approved still stands in its place.
 */
export function LiveMoons({ art, onNow }: { art: string; onNow: (now: MoonsNow) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let sprite: HTMLCanvasElement | null = null;
    let timer = 0;
    let cancelled = false;

    const draw = () => {
      const node = canvas.current;
      if (!node || !sprite || document.hidden) return;
      const at = new Date();
      const layout = layoutMoons(moons(julianDayOf(at)));
      if (paint(node, sprite, layout)) {
        setLive(true);
        onNow({ at, layout });
      }
    };
    const onVisible = () => {
      window.clearInterval(timer);
      if (document.hidden) return;
      draw();
      timer = window.setInterval(draw, EVERY_MS);
    };

    loadSprite(art)
      .then((loaded) => {
        if (cancelled) return;
        sprite = loaded;
        onVisible();
      })
      .catch(() => {
        /* no sprite, no live drawing: the approved still remains */
      });

    const resize = new ResizeObserver(draw);
    if (canvas.current) resize.observe(canvas.current);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      resize.disconnect();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [art, onNow]);

  return (
    <>
      {live ? null : <img className="cosmic-art cosmic-moons" src={art} alt="" />}
      <canvas
        ref={canvas}
        className="cosmic-art cosmic-moons cosmic-moons--live"
        data-live={live || undefined}
        aria-hidden="true"
      />
    </>
  );
}

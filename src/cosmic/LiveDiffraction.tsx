import { useEffect, useRef, useState } from 'react';
import { createDiffraction, type DiffractionPainter } from './diffraction';

/** Backing-store ceiling: the sum is costly per pixel, and the soft look hides finer grain. */
const MAX_PIXELS = 1100;
/** The bloom is the same pattern, small and blurred: a quarter size is plenty. */
const GLOW_SCALE = 0.25;
/** A repaint is worth its cost only when the size changes by more than this. */
const RESIZE_SHARE = 0.08;

function backingSize(canvas: HTMLCanvasElement): { w: number; h: number } | null {
  const box = canvas.getBoundingClientRect();
  if (box.width === 0) return null;
  const k = Math.min(window.devicePixelRatio || 1, 2, MAX_PIXELS / box.width);
  return { w: Math.round(box.width * k), h: Math.round(box.height * k) };
}

function copyGlow(from: HTMLCanvasElement, to: HTMLCanvasElement) {
  to.width = Math.max(1, Math.round(from.width * GLOW_SCALE));
  to.height = Math.max(1, Math.round(from.height * GLOW_SCALE));
  to.getContext('2d')?.drawImage(from, 0, 0, to.width, to.height);
}

/**
 * The shadow of a structure, painted from the model once, and again only if the page's size
 * changes enough to need it. Until then, and wherever WebGL2 is missing or fails, the computed
 * still (rendered from the same model) stands in its place.
 */
export function LiveDiffraction({ still }: { still: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = canvas.current;
    const bloom = glow.current;
    if (!node || !bloom) return;
    let painter: DiffractionPainter | null = null;
    let painted = { w: 0, h: 0 };
    let timer = 0;

    const paint = async () => {
      const size = backingSize(node);
      if (!size) return;
      const changed = Math.abs(size.w - painted.w) / Math.max(1, painted.w);
      if (painter && changed < RESIZE_SHARE) return;
      node.width = size.w;
      node.height = size.h;
      painted = size;
      try {
        painter ??= createDiffraction(node);
        await painter.paint();
        copyGlow(node, bloom);
        setLive(true);
      } catch {
        // No WebGL2, or the shader would not build: the computed still remains.
        painter?.dispose();
        painter = null;
        setLive(false);
      }
    };

    void paint();
    const resize = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void paint(), 250);
    });
    resize.observe(node);
    return () => {
      window.clearTimeout(timer);
      resize.disconnect();
      painter?.dispose();
    };
  }, []);

  return (
    <>
      {live ? null : <img className="cosmic-art cosmic-diffraction" src={still} alt="" />}
      <canvas
        ref={glow}
        className="cosmic-art cosmic-diffraction cosmic-diffraction--glow"
        data-live={live || undefined}
        aria-hidden="true"
      />
      <canvas
        ref={canvas}
        className="cosmic-art cosmic-diffraction cosmic-diffraction--live"
        data-live={live || undefined}
        aria-hidden="true"
      />
    </>
  );
}

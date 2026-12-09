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
    let generation = 0;
    let visible = false;
    let lost = false;

    const paint = async () => {
      if (!visible || document.hidden || lost) return;
      const size = backingSize(node);
      if (!size) return;
      const changed = Math.abs(size.w - painted.w) / Math.max(1, painted.w);
      if (painter && changed < RESIZE_SHARE) return;
      node.width = size.w;
      node.height = size.h;
      painted = size;
      try {
        const id = ++generation;
        painter ??= createDiffraction(node);
        await painter.paint();
        if (generation !== id) return;
        copyGlow(node, bloom);
        setLive(true);
      } catch {
        // No WebGL2, or the shader would not build: the computed still remains.
        painter?.dispose();
        painter = null;
        setLive(false);
      }
    };

    const onLoss = (event: Event) => {
      event.preventDefault();
      lost = true;
      generation += 1;
      painter?.dispose();
      painter = null;
      setLive(false);
    };
    const onRestore = () => {
      lost = false;
      void paint();
    };
    const onVisibility = () => { if (!document.hidden) void paint(); };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) void paint();
    });
    intersection.observe(node);
    node.addEventListener('webglcontextlost', onLoss);
    node.addEventListener('webglcontextrestored', onRestore);
    document.addEventListener('visibilitychange', onVisibility);
    const resize = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void paint(), 250);
    });
    resize.observe(node);
    return () => {
      window.clearTimeout(timer);
      generation += 1;
      resize.disconnect();
      intersection.disconnect();
      node.removeEventListener('webglcontextlost', onLoss);
      node.removeEventListener('webglcontextrestored', onRestore);
      document.removeEventListener('visibilitychange', onVisibility);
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

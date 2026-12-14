import { useEffect, useState, type RefObject } from 'react';

// Keep the canvas in the layout so chapter anchors work before the artwork loads.
export function useNearViewport(ref: RefObject<HTMLElement | null>) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect();
        setReady(true);
      }
    }, { rootMargin: '400px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return ready;
}

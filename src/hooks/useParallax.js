import { useEffect, useRef } from 'react';

export function useParallax() {
  const layersRef = useRef([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return;

    let ticking = false;
    let scrollY = 0;

    function update() {
      layersRef.current.forEach((layer) => {
        if (!layer) return;
        const speed = parseFloat(layer.dataset.speed) || 0.05;
        const y = scrollY * speed;
        layer.style.transform = `translate3d(0,${y}px,0)`;
      });
      ticking = false;
    }

    function requestUpdate() {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }

    function onScroll() {
      scrollY = window.scrollY || window.pageYOffset;
      requestUpdate();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return layersRef;
}

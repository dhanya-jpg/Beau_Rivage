import { useEffect, useRef } from 'react';

/**
 * Non-blocking GPU-composited Maison Companion Ring & Scroll Direction Indicator.
 * Leaves the native OS pointer intact for 0ms hardware responsiveness while caching
 * DOM targets so mousemove never triggers unnecessary selector walks.
 */
export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = rootRef.current;
    if (!finePointer || reducedMotion || !el) return;

    let x = -100;
    let y = -100;
    let hasMoved = false;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let scrollTimeout = 0;
    let hoverMode: 'default' | 'pointer' | 'view' | 'hidden' = 'default';
    let isScrolling = false;
    let lastTarget: Element | null = null;

    const resolveMode = (target: Element | null): 'default' | 'pointer' | 'view' | 'hidden' => {
      if (!target) return 'default';
      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        return 'hidden';
      }
      if (target.closest('[data-cursor="view"]')) {
        return 'view';
      }
      if (target.closest('a, button, [role="button"], label[for], summary')) {
        return 'pointer';
      }
      return 'default';
    };

    const applyMode = (mode: string) => {
      if (el.dataset.mode !== mode) {
        el.dataset.mode = mode;
      }
    };

    const flush = () => {
      rafId = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const scheduleFlush = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      x = e.clientX;
      y = e.clientY;
      hasMoved = true;
      if (el.dataset.visible !== 'true') {
        el.dataset.visible = 'true';
      }

      const target = e.target instanceof Element ? e.target : null;
      if (target !== lastTarget) {
        lastTarget = target;
        hoverMode = resolveMode(target);
        if (!isScrolling) {
          applyMode(hoverMode);
        }
      }

      scheduleFlush();
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (!hasMoved || Math.abs(delta) < 4) return;

      isScrolling = true;
      applyMode(delta > 0 ? 'scroll-down' : 'scroll-up');

      if (scrollTimeout) window.clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        isScrolling = false;
        const underPointer = document.elementFromPoint(x, y);
        lastTarget = underPointer;
        hoverMode = resolveMode(underPointer);
        applyMode(hoverMode);
      }, 180);
    };

    const onPointerLeave = () => {
      el.dataset.visible = 'false';
      lastTarget = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      if (scrollTimeout) window.clearTimeout(scrollTimeout);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-mode="default"
      data-visible="false"
      className="br-cursor-root"
    >
      <div className="br-cursor-ring">
        <span className="br-cursor-dot" />
        <span className="br-cursor-label">View</span>
        <svg className="br-cursor-arrow-down" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <path d="M8 3v10m0 0l-4-4m4 4l4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg className="br-cursor-arrow-up" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <path d="M8 13V3m0 0L4 7m4-4l4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

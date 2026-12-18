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
    let dirtyPos = false;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let scrollTimeout = 0;
    let hoverMode: 'default' | 'pointer' | 'view' = 'default';
    let isScrolling = false;
    let lastTarget: EventTarget | null = null;

    const flush = () => {
      rafId = 0;
      if (dirtyPos) {
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        dirtyPos = false;
      }
    };

    const scheduleFlush = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      dirtyPos = true;
      if (el.dataset.visible !== 'true') {
        el.dataset.visible = 'true';
      }

      if (e.target !== lastTarget) {
        lastTarget = e.target;
        const target = e.target as HTMLElement | null;
        if (target) {
          if (target.closest('[data-cursor="view"]')) {
            hoverMode = 'view';
          } else if (
            target.closest('a, button, select, input, textarea, [role="button"], label[for]')
          ) {
            hoverMode = 'pointer';
          } else {
            hoverMode = 'default';
          }
          if (!isScrolling && el.dataset.mode !== hoverMode) {
            el.dataset.mode = hoverMode;
          }
        }
      }

      scheduleFlush();
    };

    const triggerScrollIndicator = (dir: 'scroll-down' | 'scroll-up') => {
      isScrolling = true;
      if (el.dataset.mode !== dir) {
        el.dataset.mode = dir;
      }
      if (scrollTimeout) window.clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        isScrolling = false;
        el.dataset.mode = hoverMode;
      }, 240);
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2) return;
      triggerScrollIndicator(e.deltaY > 0 ? 'scroll-down' : 'scroll-up');
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (Math.abs(delta) < 2) return;
      triggerScrollIndicator(delta > 0 ? 'scroll-down' : 'scroll-up');
    };

    const onMouseLeave = () => {
      el.dataset.visible = 'false';
      lastTarget = null;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onMouseLeave);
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

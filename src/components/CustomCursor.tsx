import { useEffect, useRef } from 'react';

/**
 * Zero-React-re-render Custom Cursor & Scroll Progress Bar.
 * Updates transform & mode attributes directly via DOM refs inside rAF
 * so wheel/trackpad scrolling stays locked at native 120fps without jank.
 */
export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = rootRef.current;
    if (!finePointer || reducedMotion || !el) {
      document.documentElement.classList.remove('br-custom-cursor-active');
      return;
    }

    document.documentElement.classList.add('br-custom-cursor-active');

    let x = -100;
    let y = -100;
    let dirtyPos = false;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let scrollTimeout = 0;
    let hoverMode: 'default' | 'pointer' | 'view' = 'default';
    let isScrolling = false;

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

      scheduleFlush();
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (Math.abs(delta) < 2) return;

      isScrolling = true;
      el.dataset.mode = delta > 0 ? 'scroll-down' : 'scroll-up';

      if (scrollTimeout) window.clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        isScrolling = false;
        el.dataset.mode = hoverMode;
      }, 280);
    };

    const onMouseLeave = () => {
      el.dataset.visible = 'false';
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave, { passive: true });

    return () => {
      document.documentElement.classList.remove('br-custom-cursor-active');
      window.removeEventListener('mousemove', onMouseMove);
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
      data-cursor-mode="default"
      className="br-cursor-root"
    >
      <div className="br-cursor-ring">
        <span className="br-cursor-dot" />
        <span className="br-cursor-label">View</span>
        <svg className="br-cursor-arrow-down" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M8 3v10m0 0l-4-4m4 4l4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg className="br-cursor-arrow-up" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M8 13V3m0 0L4 7m4-4l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#B84A24] will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

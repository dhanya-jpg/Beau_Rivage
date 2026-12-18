import { useEffect, useRef, useState } from 'react';

type CursorMode = 'default' | 'pointer' | 'view' | 'scroll-down' | 'scroll-up';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const lastScrollY = useRef(0);
  const scrollTimerRef = useRef<number | null>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      setEnabled(false);
      document.documentElement.classList.remove('br-custom-cursor-active');
      return;
    }

    setEnabled(true);
    document.documentElement.classList.add('br-custom-cursor-active');
    lastScrollY.current = window.scrollY;

    const updatePosition = () => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
      }
      rafRef.current = null;
    };

    const handleMouseMove = (e: MouseEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      setVisible(true);
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(updatePosition);
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-cursor="view"]')) {
        setMode((prev) => (prev.startsWith('scroll') ? prev : 'view'));
      } else if (
        target.closest('a, button, select, input, textarea, [role="button"], label[for]')
      ) {
        setMode((prev) => (prev.startsWith('scroll') ? prev : 'pointer'));
      } else {
        setMode((prev) => (prev.startsWith('scroll') ? prev : 'default'));
      }
    };

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;
      lastScrollY.current = currentY;
      if (Math.abs(delta) < 2) return;

      setMode(delta > 0 ? 'scroll-down' : 'scroll-up');
      if (scrollTimerRef.current) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        setMode('default');
      }, 360);
    };

    const handleMouseLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.documentElement.classList.remove('br-custom-cursor-active');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (!enabled || !visible) return null;

  const isScroll = mode === 'scroll-down' || mode === 'scroll-up';
  const isView = mode === 'view';
  const isPointer = mode === 'pointer';

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-cursor-mode={mode}
      className="fixed top-0 left-0 z-[9999] pointer-events-none -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <div
        className={`flex items-center justify-center rounded-full transition-all duration-200 ease-out ${
          isView
            ? 'w-14 h-14 bg-[#141413]/90 text-[#FAF9F6] border border-[#B08D57]/60'
            : isScroll
              ? 'w-10 h-10 bg-[#6B1D2F] text-[#FAF9F6] border border-[#FAF9F6]/30 shadow-md'
              : isPointer
                ? 'w-9 h-9 border-2 border-[#6B1D2F] bg-[#6B1D2F]/10'
                : 'w-6 h-6 border border-[#141413]/75 bg-transparent'
        }`}
      >
        {isView && (
          <span className="text-[9px] font-semibold tracking-[0.2em] uppercase">View</span>
        )}
        {mode === 'scroll-down' && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 3v10m0 0l-4-4m4 4l4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {mode === 'scroll-up' && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 13V3m0 0L4 7m4-4l4 4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {!isView && !isScroll && (
          <span
            className={`rounded-full transition-all duration-150 ${
              isPointer ? 'w-1.5 h-1.5 bg-[#6B1D2F]' : 'w-1 h-1 bg-[#141413]'
            }`}
          />
        )}
      </div>
    </div>
  );
}

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-[#6B1D2F] transition-[width] duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

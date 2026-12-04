import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

const UserCursor = ({ label = 'Creative Box' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const hideTimerRef = useRef(null);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const smoothX = useSpring(cursorX, { stiffness: 480, damping: 34, mass: 0.4 });
  const smoothY = useSpring(cursorY, { stiffness: 480, damping: 34, mass: 0.4 });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    setIsEnabled(true);

    const scheduleAutoHide = (delayMs) => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => {
        setIsVisible(false);
      }, delayMs);
    };

    const handleMove = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setIsVisible(true);
      if (e.pointerType === 'touch') {
        scheduleAutoHide(1800);
      } else if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };

    const handleTouch = (e) => {
      const touch = e.touches?.[0];
      if (!touch) return;
      cursorX.set(touch.clientX);
      cursorY.set(touch.clientY);
      setIsVisible(true);
      scheduleAutoHide(1800);
    };

    const handleLeave = () => setIsVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleMove, { passive: true });
    window.addEventListener('touchstart', handleTouch, { passive: true });
    window.addEventListener('touchmove', handleTouch, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleMove);
      window.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('touchmove', handleTouch);
      document.removeEventListener('mouseleave', handleLeave);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [cursorX, cursorY]);

  if (!isEnabled) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ duration: 0.18 }}
          style={{ x: smoothX, y: smoothY }}
          className="fixed top-0 left-0 z-[60] pointer-events-none select-none will-change-transform"
        >
          {/* Collaborator Pointer Arrow */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="drop-shadow-md -translate-x-0.5 -translate-y-0.5"
          >
            <path
              d="M4 3L20 11.5L12.5 13.5L9.5 21L4 3Z"
              fill="#f5a623"
              stroke="#1b253b"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
          </svg>

          {/* Name Tag Pill */}
          <div className="ml-3.5 -mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary/95 text-white border border-primary/60 shadow-lg shadow-black/25 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[11px] font-extrabold tracking-wide whitespace-nowrap">
              {label}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UserCursor;

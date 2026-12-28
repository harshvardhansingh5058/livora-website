'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';

// Tracks the previous pathname across client-side navigations so the
// transition never plays on initial load or when only query params change.
let lastPathname = null;

export default function Template({ children }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  const [shouldAnimate] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (lastPathname === null) return false;
    return lastPathname !== pathname;
  });

  const [panelVisible, setPanelVisible] = useState(shouldAnimate);

  useEffect(() => {
    lastPathname = pathname;
  }, [pathname]);

  useEffect(() => {
    if (!panelVisible) return undefined;
    const safetyTimer = setTimeout(() => setPanelVisible(false), 620);
    return () => clearTimeout(safetyTimer);
  }, [panelVisible]);

  if (!shouldAnimate) {
    return <div className="w-full">{children}</div>;
  }

  if (prefersReducedMotion) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="w-full"
      >
        {children}
      </motion.div>
    );
  }

  return (
    <>
      {panelVisible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: '0%' }}
          animate={{ y: '-100%' }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => setPanelVisible(false)}
          className="pointer-events-none fixed inset-0 z-[150] flex items-center justify-center bg-[#0A2947] border-b-2 border-[#D4AF37]"
        >
          <span className="font-serif text-[18px] font-bold tracking-[0.28em] text-[#F5ECDC] select-none">
            LIVORA
          </span>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.76, 0, 0.24, 1] }}
        className="w-full"
      >
        {children}
      </motion.div>
    </>
  );
}

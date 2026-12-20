"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";

/**
 * WEB-03 page transition for the public pages. A template (unlike a layout) mounts again on
 * every navigation, so each new page fades in.
 *
 * The first page of a visit is not animated: it is server-rendered and should paint at once
 * (LCP), and starting it at opacity 0 would hide content until JavaScript runs. Only later
 * client-side navigations fade. Opacity only, so nothing moves and nothing shifts layout.
 * Reduced motion is handled by <MotionConfig reducedMotion="user"> in providers.tsx.
 */
let hasMounted = false;

export default function SiteTemplate({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const animate = hasMounted && !reduceMotion;
  useEffect(() => {
    hasMounted = true;
  }, []);

  return (
    <motion.div
      className="flex min-w-0 flex-1 flex-col"
      initial={animate ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

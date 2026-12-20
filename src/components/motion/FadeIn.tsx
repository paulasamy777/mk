"use client";

import { motion, type HTMLMotionProps } from "motion/react";

/**
 * WEB-03: section entrance (fade and a short rise) when it scrolls into view, once.
 *
 * The starting state is the same on the server and in the browser, so there is no hydration
 * mismatch (an earlier version read useReducedMotion() during render, which is null on the
 * server and true/false in the browser). Reduced motion is handled once for the whole site by
 * <MotionConfig reducedMotion="user"> in providers.tsx: the rise is dropped and only the quick
 * fade remains. Only opacity and transform animate, so nothing shifts layout (no CLS).
 *
 * Don't wrap the first thing painted on a page (hero headline, LCP) in this.
 */
export function FadeIn({ delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    />
  );
}

/** Small delay between items of a list that enter together, capped so long lists don't drag. */
export function staggerDelay(index: number, step = 0.06, max = 0.3): number {
  return Math.min(index * step, max);
}

"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

/**
 * WEB-03: smooth entrance that respects prefers-reduced-motion.
 * Use for section entrances; keep durations short.
 */
export function FadeIn({ delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    />
  );
}

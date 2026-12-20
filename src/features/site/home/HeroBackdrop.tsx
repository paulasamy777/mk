"use client";

import { motion } from "motion/react";
import Image from "next/image";

/**
 * WEB-03 hero entrance from the approved home: the photo settles from a slight zoom.
 * Only `transform` animates and the photo is visible from the first paint, so it doesn't
 * delay LCP or shift layout. Reduced motion (MotionConfig in providers.tsx) skips the zoom.
 */
export function HeroBackdrop({ src, alt }: { src: string; alt: string }) {
  return (
    <motion.div
      className="absolute inset-0 -z-10"
      initial={{ scale: 1.06 }}
      animate={{ scale: 1 }}
      transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <Image src={src} alt={alt} fill preload sizes="100vw" className="object-cover" />
    </motion.div>
  );
}

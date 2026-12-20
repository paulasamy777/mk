"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Seconds left before "Resend code" is allowed again. Starts running on mount
 * (a code was just sent); call `start()` after each resend.
 */
export function useResendCooldown(seconds = 60) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  const start = useCallback(() => setLeft(seconds), [seconds]);
  return { left, start, ready: left <= 0 };
}

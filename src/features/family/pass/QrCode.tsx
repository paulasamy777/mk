import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { encodeQr } from "./qrEncoder";

/** QR code as an SVG (dark modules on a light tile with a quiet zone). `label` is read to screen readers. */
export function QrCode({ value, label, className }: { value: string; label: string; className?: string }) {
  const { size, path } = useMemo(() => {
    const modules = encodeQr(value);
    // The standard quiet zone is 4 modules; some scanners reject less.
    const quiet = 4;
    let d = "";
    modules.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
      }),
    );
    return { size: modules.length + quiet * 2, path: d };
  }, [value]);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn("rounded-xl bg-text", className)}
    >
      <path d={path} className="fill-ink" />
    </svg>
  );
}

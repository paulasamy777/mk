import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 ease-out-soft disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow";

// UX-02: yellow surfaces ALWAYS use dark text (text-on-yellow). Never text-white on yellow.
const variants: Record<ButtonVariant, string> = {
  primary: "bg-yellow text-on-yellow hover:bg-yellow-hover",
  secondary: "bg-surface-2 text-text hover:bg-line",
  outline: "border border-line text-text hover:border-muted",
  ghost: "text-text hover:bg-surface-2",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-base",
  lg: "h-14 px-8 text-base sm:text-lg",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icon rendered after the label (for example an arrow). */
  iconRight?: ReactNode;
  iconLeft?: ReactNode;
}

export type ButtonProps = ComponentProps<"button"> & CommonProps;

export function Button({
  variant,
  size,
  iconLeft,
  iconRight,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {iconLeft}
      {children}
      {iconRight}
    </button>
  );
}

export type ButtonLinkProps = ComponentProps<typeof Link> & CommonProps;

/** A link that looks like a Button. Use for navigation (CTAs), Button for actions. */
export function ButtonLink({ variant, size, iconLeft, iconRight, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {iconLeft}
      {children}
      {iconRight}
    </Link>
  );
}

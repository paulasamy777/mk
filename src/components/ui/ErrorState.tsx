"use client";

import { AlertCircle } from "lucide-react";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

interface ErrorStateProps {
  title?: string;
  /** This message is the whole page, so its title is the main heading. */
  wholePage?: boolean;
  /** Any thrown value. Shows the API's user message, never a raw code (SRS 7.3). */
  error?: unknown;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  wholePage = false,
  error,
  message,
  onRetry,
  className,
}: ErrorStateProps) {
  const text = message ?? (error !== undefined ? getErrorMessage(error) : "Please try again.");
  const Heading = wholePage ? "h1" : "h3";
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 rounded-card border border-error/30 bg-error/5 px-6 py-12 text-center",
        className,
      )}
    >
      <AlertCircle aria-hidden="true" className="size-8 text-error" />
      <Heading className="text-xl">{title}</Heading>
      <p className="max-w-md text-muted">{text}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-2">
          Try again
        </Button>
      ) : null}
    </div>
  );
}

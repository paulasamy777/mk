import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface FormAlertProps {
  tone?: "error" | "success" | "info";
  children: ReactNode;
  className?: string;
}

/** Form-level message (API errors without a field, confirmations). Errors are announced to screen readers. */
export function FormAlert({ tone = "error", children, className }: FormAlertProps) {
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        tone === "error" && "border-error/30 bg-error/10 text-text",
        tone === "success" && "border-success/30 bg-success/10 text-text",
        tone === "info" && "border-line bg-surface-2 text-text",
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          "mt-0.5 size-4 shrink-0",
          tone === "error" && "text-error",
          tone === "success" && "text-success",
          tone === "info" && "text-muted",
        )}
      />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}

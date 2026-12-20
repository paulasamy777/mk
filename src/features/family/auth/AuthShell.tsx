import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

interface AuthShellProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

/** Shared frame for sign-in, sign-up and password pages (no design: built from Card + tokens). */
export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <section className="container-page flex flex-1 justify-center py-10 sm:py-16">
      <div className="w-full max-w-md min-w-0">
        <Card className="sm:p-8">
          <h1 className="text-3xl break-words sm:text-4xl">{title}</h1>
          {description ? <p className="mt-2 text-muted">{description}</p> : null}
          <div className="mt-6">{children}</div>
        </Card>
        {footer ? <div className="mt-6 text-center text-sm text-muted">{footer}</div> : null}
      </div>
    </section>
  );
}

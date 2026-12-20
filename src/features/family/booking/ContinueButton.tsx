import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** "Continue →" as in designs 04–07: full width on phones, end-aligned from sm up. */
export function ContinueButton({ pending, label = "Continue" }: { pending?: boolean; label?: string }) {
  return (
    <div className="flex sm:justify-end">
      <Button
        type="submit"
        size="lg"
        className="w-full sm:w-auto"
        disabled={pending}
        iconRight={<ArrowRight aria-hidden="true" className="size-5" />}
      >
        {pending ? "Saving…" : label}
      </Button>
    </div>
  );
}

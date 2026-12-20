"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, ChevronRight, Clock, FileText } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { cn } from "@/lib/cn";
import { USE_MOCK } from "@/lib/env";
import { formatCairoDate } from "@/lib/format";
import type { Booking, DocumentSide, DocumentStatus, DocumentUpload, IdType } from "@/types";
import { useUnauthorizedRedirect } from "../auth/useUnauthorizedRedirect";
import { ChoiceGroup } from "../forms/ChoiceGroup";
import { FormAlert } from "../forms/FormAlert";
import { manageHref } from "../pass/WhatsNext";
import { useBookingParam } from "../room/useBookingParam";
import { FilePreview, UploadSide } from "./UploadSide";

type Step = "document" | DocumentSide | "check";
const TYPE_LABEL: Record<IdType, string> = { national_id: "National ID", passport: "Passport" };
const STATUSES: DocumentStatus[] = ["missing", "submitted", "approved", "rejected"];

function sidesFor(type: IdType): DocumentSide[] {
  return type === "passport" ? ["front"] : ["front", "back"];
}

function sideTitle(side: DocumentSide, type: IdType) {
  if (type === "passport") return "Photo page of the passport";
  return side === "front" ? "Front of the ID" : "Back of the ID";
}

/** Mock mode only: `?state=missing|submitted|approved|rejected` shows that document state. */
function useMockDocument(state: string | null): DocumentUpload | null {
  const [doc, setDoc] = useState<DocumentUpload | null>(null);
  useEffect(() => {
    if (!USE_MOCK || !state || !STATUSES.includes(state as DocumentStatus)) return;
    let alive = true;
    void import("@/lib/api/mock").then((mock) => {
      if (alive) setDoc(mock.MOCK_DOCUMENT_SCENARIOS[state as DocumentStatus]);
    });
    return () => {
      alive = false;
    };
  }, [state]);
  return doc;
}

function Stepper({ steps, current, done }: { steps: Step[]; current: Step; done: (s: Step) => boolean }) {
  const label = (s: Step) =>
    s === "document" ? "Document" : s === "front" ? "Front" : s === "back" ? "Back" : "Check";
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Steps">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            aria-current={s === current ? "step" : undefined}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold",
              s === current ? "bg-text text-ink" : done(s) ? "bg-surface-2 text-success" : "bg-surface-2 text-muted",
            )}
          >
            {done(s) && s !== current ? <Check aria-hidden="true" className="size-3.5" /> : null}
            {label(s)}
          </span>
          {i < steps.length - 1 ? <ChevronRight aria-hidden="true" className="size-4 text-muted" /> : null}
        </li>
      ))}
    </ol>
  );
}

function Aside({
  booking,
  doc,
  type,
  files,
}: {
  booking: Booking;
  doc: DocumentUpload;
  type: IdType | null;
  files: Partial<Record<DocumentSide, File>>;
}) {
  const traveller = booking.travellers.find((t) => t.id === doc.travellerId);
  const sideValue = (side: DocumentSide) =>
    files[side] ? <span className="text-success">Added</span> : doc[side] && doc.status !== "missing" ? "Sent" : "—";
  return (
    <Card className="flex flex-col gap-4 lg:sticky lg:top-28">
      <div>
        <p className="font-display text-lg font-bold break-words">{booking.tripName}</p>
        {traveller ? <p className="text-sm text-muted">{traveller.fullName}</p> : null}
      </div>
      <dl className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Document</dt>
          <dd>{type ? TYPE_LABEL[type] : "—"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{type === "passport" ? "Photo page" : "Front"}</dt>
          <dd>{sideValue("front")}</dd>
        </div>
        {type !== "passport" ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Back</dt>
            <dd>{sideValue("back")}</dd>
          </div>
        ) : null}
        {doc.deadline ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Deadline</dt>
            <dd>{formatCairoDate(doc.deadline)}</dd>
          </div>
        ) : null}
      </dl>
    </Card>
  );
}

/** Thumbnails of what was sent (short-lived signed links, WEB-94). */
function SentSides({ doc }: { doc: DocumentUpload }) {
  const sides = (["front", "back"] as const).filter((side) => doc[side]?.previewUrl);
  if (sides.length === 0) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {sides.map((side) => {
        const file = doc[side];
        const rejected = doc.rejection?.sides.includes(side);
        return (
          <figure key={side} className={cn("rounded-xl border p-3", rejected ? "border-error" : "border-line")}>
            <figcaption className="mb-2 flex items-center justify-between gap-2 text-sm font-semibold">
              {sideTitle(side, doc.type ?? "national_id")}
              {rejected ? <Badge tone="error">Retake</Badge> : null}
            </figcaption>
            {file?.mimeType === "application/pdf" ? (
              <p className="flex items-center gap-2 text-sm text-muted">
                <FileText aria-hidden="true" className="size-5" />
                {file.fileName}
              </p>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={file?.previewUrl ?? ""} alt={`${side} as sent`} className="w-full rounded-lg object-contain" />
            )}
          </figure>
        );
      })}
    </div>
  );
}

function Wizard({
  booking,
  doc,
  onSent,
}: {
  booking: Booking;
  doc: DocumentUpload;
  onSent: (d: DocumentUpload) => void;
}) {
  const retakeOnly = doc.status === "rejected" && doc.rejection ? doc.rejection.sides : null;
  const [type, setType] = useState<IdType | null>(retakeOnly ? doc.type : null);
  const [files, setFiles] = useState<Partial<Record<DocumentSide, File>>>({});
  const sides = retakeOnly ?? (type ? sidesFor(type) : ["front", "back"]);
  const steps: Step[] = [...(retakeOnly ? [] : (["document"] as Step[])), ...sides, "check"];
  const [step, setStep] = useState<Step>(steps[0]);
  const [returnToCheck, setReturnToCheck] = useState(false);
  const traveller = booking.travellers.find((t) => t.id === doc.travellerId);

  const send = useMutation({
    mutationFn: async () => {
      let last: DocumentUpload | null = null;
      for (const side of sides) {
        const file = files[side];
        if (!file || !type) throw new Error("missing file");
        last = await api.bookings.uploadDocument(booking.id, { travellerId: doc.travellerId, type, side, file });
      }
      return last as DocumentUpload;
    },
    onSuccess: onSent,
  });

  const go = (next: Step) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const nextAfter = (s: Step): Step => (returnToCheck ? "check" : steps[steps.indexOf(s) + 1]);
  const done = (s: Step) =>
    s === "document" ? type !== null : s === "check" ? false : Boolean(files[s as DocumentSide]);

  let title: string;
  let content: ReactNode;
  if (step === "document") {
    title = "Choose a document";
    content = (
      <ChoiceGroup
        legend="Which one will you upload?"
        name="idType"
        layout="stack"
        choices={[
          { value: "national_id", label: "National ID", description: "Front and back" },
          { value: "passport", label: "Passport", description: "The photo page" },
        ]}
        value={type}
        onChange={(value) => {
          setType(value);
          setFiles({});
        }}
      />
    );
  } else if (step === "check") {
    title = "Check and send";
    content = (
      <div className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {sides.map((side) => (
            <div key={side} className="flex flex-col gap-2 rounded-card border border-line bg-surface-1 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">{sideTitle(side, type ?? "national_id")}</p>
                <button
                  type="button"
                  onClick={() => {
                    setReturnToCheck(true);
                    go(side);
                  }}
                  className="text-sm font-semibold text-yellow underline-offset-4 hover:underline"
                >
                  Retake<span className="sr-only"> {sideTitle(side, type ?? "national_id")}</span>
                </button>
              </div>
              {files[side] ? <FilePreview file={files[side]} className="max-h-60" /> : null}
            </div>
          ))}
        </div>
        {traveller ? (
          <div className="rounded-card border border-line bg-surface-1 p-4">
            <p className="font-semibold">The name on the ID should match the booking</p>
            <p className="text-sm text-muted">
              {traveller.fullName} · born {formatCairoDate(traveller.dateOfBirth)}
            </p>
          </div>
        ) : null}
        {send.isError ? <FormAlert>{getErrorMessage(send.error)}</FormAlert> : null}
      </div>
    );
  } else {
    title =
      step === "front" ? (type === "passport" ? "Photo of the passport" : "Photo of the front") : "Photo of the back";
    content = (
      <UploadSide
        side={step}
        idType={type ?? "national_id"}
        file={files[step] ?? null}
        onFile={(file) => setFiles((current) => ({ ...current, [step]: file ?? undefined }))}
      />
    );
  }

  const canContinue =
    step === "document" ? type !== null : step === "check" ? sides.every((s) => files[s]) : Boolean(files[step]);
  const first = steps.indexOf(step) === 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="flex min-w-0 flex-col gap-6">
        <Stepper steps={steps} current={step} done={done} />
        <h2 className="text-4xl sm:text-5xl">{title}</h2>
        {retakeOnly && doc.rejection && step !== "check" ? <FormAlert>{doc.rejection.reason}</FormAlert> : null}
        {content}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {!first ? (
            <Button
              variant="outline"
              size="lg"
              iconLeft={<ArrowLeft aria-hidden="true" className="size-5" />}
              onClick={() => {
                setReturnToCheck(false);
                go(steps[steps.indexOf(step) - 1]);
              }}
            >
              Back
            </Button>
          ) : (
            <span />
          )}
          {step === "check" ? (
            <Button
              size="lg"
              disabled={!canContinue || send.isPending}
              iconRight={<ArrowRight aria-hidden="true" className="size-5" />}
              onClick={() => send.mutate()}
            >
              {send.isPending ? "Sending…" : "Send for review"}
            </Button>
          ) : (
            <Button
              size="lg"
              disabled={!canContinue}
              iconRight={<ArrowRight aria-hidden="true" className="size-5" />}
              onClick={() => {
                const next = nextAfter(step);
                setReturnToCheck(false);
                go(next);
              }}
            >
              Continue
            </Button>
          )}
        </div>
      </div>
      <Aside booking={booking} doc={doc} type={type} files={files} />
    </div>
  );
}

function StatusView({ booking, doc, onRetake }: { booking: Booking; doc: DocumentUpload; onRetake: () => void }) {
  const head: Record<Exclude<DocumentStatus, "missing">, { icon: ReactNode; title: string; text: string }> = {
    submitted: {
      icon: <Clock className="size-8 text-yellow" />,
      title: "Sent. Waiting for review",
      text: "We'll let you know when it's checked. Nothing else to do for now.",
    },
    approved: {
      icon: <CheckCircle2 className="size-8 text-success" />,
      title: "Approved",
      text: "The ID matches the booking. You're all set.",
    },
    rejected: {
      icon: <FileText className="size-8 text-error" />,
      title: "Please retake",
      text: doc.rejection?.reason ?? "Please upload it again.",
    },
  };
  const h = head[doc.status as Exclude<DocumentStatus, "missing">];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <Card className="flex flex-col gap-5 sm:p-8">
        <span aria-hidden="true">{h.icon}</span>
        <h2 className="text-3xl sm:text-4xl">{h.title}</h2>
        <p className={doc.status === "rejected" ? "text-error" : "text-muted"}>{h.text}</p>
        <SentSides doc={doc} />
        {doc.status === "rejected" ? (
          <div>
            <Button size="lg" onClick={onRetake}>
              Retake{" "}
              {doc.rejection && doc.rejection.sides.length === 1 ? `the ${doc.rejection.sides[0]}` : "the photos"}
            </Button>
          </div>
        ) : (
          <div>
            <ButtonLink href={manageHref(booking)} variant="outline">
              Back to My trips
            </ButtonLink>
          </div>
        )}
      </Card>
      <Aside booking={booking} doc={doc} type={doc.type} files={{}} />
    </div>
  );
}

/** WEB-90..94: ID or passport upload after booking, only when the trip requires documents. */
export function IdUpload({
  bookingId,
  travellerId,
  mockState,
}: {
  bookingId: string | null;
  travellerId: string | null;
  mockState: string | null;
}) {
  const queryClient = useQueryClient();
  const { booking, query, empty } = useBookingParam(bookingId, (b) => b.documents.length > 0);
  const mockDoc = useMockDocument(mockState);
  const [retaking, setRetaking] = useState(false);
  useUnauthorizedRedirect(query.error);

  const real =
    booking?.documents.find((d) => d.travellerId === travellerId) ??
    booking?.documents.find((d) => d.status === "missing" || d.status === "rejected") ??
    booking?.documents[0] ??
    null;
  const doc = mockDoc && booking && real ? { ...mockDoc, travellerId: real.travellerId } : real;

  function onSent(updated: DocumentUpload) {
    setRetaking(false);
    if (!booking) return;
    queryClient.setQueryData<Booking>(queryKeys.me.trip(booking.id), (current) =>
      current
        ? { ...current, documents: current.documents.map((d) => (d.travellerId === updated.travellerId ? updated : d)) }
        : current,
    );
    void queryClient.invalidateQueries({ queryKey: queryKeys.me.trips, exact: true });
  }

  let body: ReactNode;
  if (query.isPending) body = <Skeleton className="h-96 w-full" />;
  else if (query.isError) body = <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  else if (empty || !booking || !doc) {
    body = (
      <EmptyState
        icon={<FileText className="size-8" />}
        title="No ID needed for this trip"
        action={<ButtonLink href={booking ? manageHref(booking) : "/my"}>Back to My trips</ButtonLink>}
      />
    );
  } else if (doc.status === "missing" || retaking) {
    body = <Wizard key={`${doc.id}-${retaking}`} booking={booking} doc={doc} onSent={onSent} />;
  } else {
    body = <StatusView booking={booking} doc={doc} onRetake={() => setRetaking(true)} />;
  }

  return (
    <section className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={booking ? manageHref(booking) : "/my"}
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-text"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span className="break-words">My trips{booking ? ` · ${booking.tripName}` : ""}</span>
        </Link>
        {doc?.deadline ? (
          <Badge tone="yellow">
            <CalendarDays aria-hidden="true" className="size-3" />
            Due {formatCairoDate(doc.deadline)}
          </Badge>
        ) : null}
      </div>
      <h1 className="sr-only">ID or passport upload</h1>
      <div className="mt-6">{body}</div>
    </section>
  );
}

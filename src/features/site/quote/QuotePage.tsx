"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, MessageSquareText, SearchX } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { FormAlert } from "@/features/family/forms/FormAlert";
import { api, getErrorMessage, isApiError, queryKeys } from "@/lib/api";
import {
  FEES_INCLUDED_LABEL,
  formatCairoDate,
  formatEgpFromPiastres,
} from "@/lib/format";
import type { Quote, QuoteAnswer } from "@/types";

const plural = (count: number, one: string) =>
  `${count} ${count === 1 ? one : `${one}s`}`;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

function Rows({
  rows,
}: {
  rows: Array<{ label: string; detail?: string; value: string }>;
}) {
  return (
    <ul className="divide-y divide-line rounded-card border border-line bg-surface-1 px-4 sm:px-5">
      {rows.map((row) => (
        <li
          key={row.label}
          className="flex items-baseline justify-between gap-4 py-4"
        >
          <span className="min-w-0">
            <span className="block font-semibold break-words">{row.label}</span>
            {row.detail ? (
              <span className="block text-sm text-muted">{row.detail}</span>
            ) : null}
          </span>
          <span className="shrink-0 font-semibold tabular-nums">
            {row.value}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Answer({ quote, quoteKey }: { quote: Quote; quoteKey: string }) {
  const queryClient = useQueryClient();
  const [isAsking, setIsAsking] = useState(false);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | undefined>();
  const send = useMutation({
    mutationFn: (input: QuoteAnswer) => api.quotes.answer(quoteKey, input),
    onSuccess: (next) => {
      queryClient.setQueryData(queryKeys.quote(quoteKey), next);
      setIsAsking(false);
    },
  });
  const error = send.isError ? (
    <FormAlert>{getErrorMessage(send.error)}</FormAlert>
  ) : null;

  if (quote.status === "approved") {
    return (
      <Card className="flex flex-col gap-3" role="status">
        <CheckCircle2 aria-hidden="true" className="size-8 text-success" />
        <h2 className="text-2xl">Quote approved</h2>
        <p className="text-muted">
          Thank you. A planner will contact you about the next steps.
        </p>
      </Card>
    );
  }
  if (quote.isOver) {
    return (
      <Card className="flex flex-col gap-3">
        <h2 className="text-2xl">This quote has ended</h2>
        <p className="text-muted">
          It was valid until {formatCairoDate(quote.validUntil)}. Ask us for a
          new one.
        </p>
        <ButtonLink href="/contact" variant="outline">
          Talk to a planner
        </ButtonLink>
      </Card>
    );
  }

  function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (note.trim().length < 5) setNoteError("Tell us what to change.");
    else send.mutate({ answer: "changes", note: note.trim() });
  }

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-muted">Price per student</p>
        <p className="mt-1 font-display text-4xl font-bold">
          {formatEgpFromPiastres(quote.pricePerStudent)}
        </p>
        <p className="mt-1 text-sm text-muted">
          {FEES_INCLUDED_LABEL} · {formatEgpFromPiastres(quote.total)} for{" "}
          {plural(quote.students, "student")}
        </p>
      </div>
      {quote.status === "changes_requested" ? (
        <div className="rounded-xl bg-surface-2 p-4 text-sm" role="status">
          <p className="font-semibold">You asked for changes</p>
          <p className="mt-1 break-words text-muted">{quote.schoolNote}</p>
          <p className="mt-2 text-muted">
            We&apos;ll send you a new quote. You can still approve this one.
          </p>
        </div>
      ) : null}
      {isAsking ? null : error}
      <Button
        size="lg"
        disabled={send.isPending}
        onClick={() => send.mutate({ answer: "approve" })}
      >
        {send.isPending && !isAsking ? "Sending…" : "Approve this quote"}
      </Button>
      <Button
        variant="outline"
        iconLeft={<MessageSquareText aria-hidden="true" className="size-4" />}
        onClick={() => {
          send.reset();
          setIsAsking(true);
        }}
      >
        Ask for changes
      </Button>
      <p className="text-sm text-muted">
        Valid until {formatCairoDate(quote.validUntil)}.
      </p>
      <Modal
        open={isAsking}
        onClose={() => setIsAsking(false)}
        title="Ask for changes"
      >
        <form noValidate onSubmit={ask} className="flex flex-col gap-4">
          {error}
          <Textarea
            label="What should we change?"
            rows={5}
            maxLength={2000}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setNoteError(undefined);
            }}
            error={noteError}
            required
          />
          <Button
            type="submit"
            disabled={send.isPending}
            className="sm:self-end"
          >
            {send.isPending ? "Sending…" : "Send to the planner"}
          </Button>
        </form>
      </Modal>
    </Card>
  );
}

function Details({ quote }: { quote: Quote }) {
  return (
    <div className="flex min-w-0 flex-col gap-10">
      <Section title="Day by day">
        <ol className="flex flex-col gap-3">
          {quote.days.map((day, index) => (
            <li
              key={index}
              className="rounded-card border border-line bg-surface-1 p-4 sm:p-5"
            >
              <p className="text-sm text-muted">Day {index + 1}</p>
              <h3 className="mt-1 text-xl break-words">{day.title}</h3>
              <p className="mt-2 break-words text-muted">
                {day.stops.join(" · ")}
              </p>
              {day.meals.length > 0 || day.overnight ? (
                <p className="mt-2 text-sm break-words">
                  {[
                    day.meals.length > 0
                      ? day.meals
                          .map((meal) => meal[0].toUpperCase() + meal.slice(1))
                          .join(", ")
                      : null,
                    day.overnight ? `Overnight: ${day.overnight}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </Section>
      <Section title="How families pay">
        <Rows
          rows={quote.installments.map((item) => ({
            label: item.label,
            detail: item.dueDate
              ? `Due ${formatCairoDate(item.dueDate)}`
              : "When they book",
            value: formatEgpFromPiastres(item.amount),
          }))}
        />
      </Section>
      {quote.extras.length > 0 ? (
        <Section title="Extras families can add">
          <Rows
            rows={quote.extras.map((extra) => ({
              label: extra.name,
              value: formatEgpFromPiastres(extra.price),
            }))}
          />
        </Section>
      ) : null}
    </div>
  );
}

/** DSH-32: the page behind the link in a quote. The school approves it or asks for changes. */
export function QuotePage({ quoteKey }: { quoteKey: string }) {
  const quote = useQuery({
    queryKey: queryKeys.quote(quoteKey),
    queryFn: () => api.quotes.get(quoteKey),
  });
  let body: ReactNode;
  if (quote.isPending) {
    body = <Skeleton className="h-96 w-full" />;
  } else if (quote.isError) {
    body =
      isApiError(quote.error) && quote.error.status === 404 ? (
        <EmptyState
          wholePage
          icon={<SearchX className="size-8" />}
          title="This quote is not here"
          description="There may be a newer one. Look for the last link we sent you, or ask us."
          action={<ButtonLink href="/contact">Talk to a planner</ButtonLink>}
        />
      ) : (
        <ErrorState wholePage error={quote.error} onRetry={() => void quote.refetch()} />
      );
  } else {
    const { destination, schoolName, students, freeTeacherSeats, days } =
      quote.data;
    body = (
      <>
        <h1 className="text-5xl break-words sm:text-6xl">
          Your trip to {destination}
        </h1>
        <p className="mt-4 break-words text-muted">
          {[
            schoolName,
            days.length === 1 ? "Day trip" : plural(days.length, "day"),
            plural(students, "student"),
            freeTeacherSeats > 0
              ? plural(freeTeacherSeats, "free teacher seat")
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-12">
          <div className="lg:sticky lg:top-28 lg:order-2">
            <Answer quote={quote.data} quoteKey={quoteKey} />
          </div>
          <Details quote={quote.data} />
        </div>
      </>
    );
  }
  return (
    <section className="container-page flex-1 py-10 sm:py-14">{body}</section>
  );
}

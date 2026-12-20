"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Input, Textarea } from "@/components/ui/Input";
import {
  composeMessage,
  contactFormSchema,
  mailtoLink,
  whatsappLinkWithText,
  type ContactFormValues,
} from "./contact";

type Errors = Partial<Record<keyof ContactFormValues, string>>;

/**
 * Contact form. The API has no contact endpoint yet, so the form writes the message for the family
 * and opens WhatsApp with it filled in (or their email app when WhatsApp isn't configured).
 */
export function ContactForm({ whatsappUrl, email }: { whatsappUrl: string | null; email: string | null }) {
  const [values, setValues] = useState<ContactFormValues>({ name: "", school: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  /** "opened": the app opened. "blocked": the browser stopped the new tab, so we show a link instead. */
  const [status, setStatus] = useState<"idle" | "opened" | "blocked">("idle");
  const [fallbackHref, setFallbackHref] = useState<string | null>(null);

  const change = (key: keyof ContactFormValues) => (event: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: event.target.value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    // The message changed, so the one we opened before is not this one any more.
    setStatus("idle");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = contactFormSchema.safeParse(values);
    if (!result.success) {
      const found: Errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof ContactFormValues;
        if (!found[key]) found[key] = issue.message;
      }
      setErrors(found);
      return;
    }
    const text = composeMessage(result.data);
    const waHref = whatsappUrl ? whatsappLinkWithText(whatsappUrl, text) : null;
    if (waHref) {
      // No "noopener" in the features: with it, window.open always returns null and we could not
      // tell a blocked tab from an opened one. The opener is cut by hand instead.
      const tab = window.open(waHref, "_blank");
      if (tab) {
        tab.opener = null;
        setStatus("opened");
      } else {
        setFallbackHref(waHref);
        setStatus("blocked");
      }
      return;
    }
    if (email) {
      // mailto: hands over to the email app without a new tab, so no pop-up blocker is involved.
      window.location.href = mailtoLink(email, text);
      setStatus("opened");
    }
  };

  const channel = whatsappUrl ? "WhatsApp" : "your email app";

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Input label="Your name" name="name" autoComplete="name" value={values.name} onChange={change("name")} error={errors.name} />
      <Input
        label="School (optional)"
        name="school"
        autoComplete="organization"
        value={values.school}
        onChange={change("school")}
        error={errors.school}
      />
      <Textarea
        label="Message"
        name="message"
        rows={5}
        value={values.message}
        onChange={change("message")}
        error={errors.message}
      />
      <button
        type="submit"
        className="inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-yellow px-7 font-semibold text-on-yellow transition-colors hover:bg-yellow-hover"
      >
        <Send aria-hidden="true" className="size-4" />
        Send on {whatsappUrl ? "WhatsApp" : "email"}
      </button>
      <p className="text-sm text-muted" aria-live="polite">
        {status === "opened" ? (
          `We opened ${channel} with your message. Press send there and a planner will reply.`
        ) : status === "blocked" && fallbackHref ? (
          <>
            Your browser blocked the new tab.{" "}
            <a href={fallbackHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-yellow hover:underline">
              Open WhatsApp with your message
            </a>
          </>
        ) : (
          `This opens ${channel} with your message ready to send.`
        )}
      </p>
    </form>
  );
}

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
  const [sent, setSent] = useState(false);

  const change = (key: keyof ContactFormValues) => (event: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: event.target.value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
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
    const href = whatsappUrl ? whatsappLinkWithText(whatsappUrl, text) : email ? mailtoLink(email, text) : null;
    if (!href) return;
    window.open(href, "_blank", "noopener,noreferrer");
    setSent(true);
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
        {sent
          ? `We opened ${channel} with your message. Press send there and a planner will reply.`
          : `This opens ${channel} with your message ready to send.`}
      </p>
    </form>
  );
}

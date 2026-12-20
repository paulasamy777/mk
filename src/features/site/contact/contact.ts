import { z } from "zod";

/** Pure helpers for /contact (WEB-110). */

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  school: z.string().trim().max(120, "Keep it under 120 characters."),
  message: z.string().trim().min(5, "Write a short message.").max(1000, "Keep it under 1,000 characters."),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

/** The message the family sends, in the order a planner reads it. */
export function composeMessage(values: ContactFormValues): string {
  const lines = [`Hi TripIt, I'm ${values.name.trim()}`];
  if (values.school.trim()) lines[0] += ` from ${values.school.trim()}`;
  lines[0] += ".";
  lines.push(values.message.trim());
  return lines.join("\n\n");
}

/** WhatsApp link with the message filled in. Keeps any query the configured link already has. */
export function whatsappLinkWithText(whatsappUrl: string, text: string): string {
  try {
    const url = new URL(whatsappUrl);
    url.searchParams.set("text", text);
    return url.toString();
  } catch {
    return whatsappUrl;
  }
}

export function mailtoLink(email: string, text: string): string {
  return `mailto:${email}?subject=${encodeURIComponent("Trip question")}&body=${encodeURIComponent(text)}`;
}

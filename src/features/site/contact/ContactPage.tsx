import { Mail, MessageCircle, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import type { SiteContent } from "@/types";
import { safeWhatsappUrl } from "./contact";
import { ContactForm } from "./ContactForm";

/** Online status line from GET /site (WEB-110). */
function OnlineStatus({ online, line }: { online: boolean; line: string }) {
  return (
    <div className="flex items-start gap-3 rounded-card border border-line bg-surface-1 p-4 sm:p-5">
      <span className="relative mt-1.5 flex size-3 shrink-0" aria-hidden="true">
        {online ? <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/60" /> : null}
        <span className={cn("relative inline-flex size-3 rounded-full", online ? "bg-success" : "bg-muted")} />
      </span>
      <div className="min-w-0">
        <p className="font-semibold">{online ? "Planners are online now" : "Planners are offline right now"}</p>
        <p className="mt-0.5 text-sm text-muted">{line}</p>
      </div>
    </div>
  );
}

/**
 * /contact (WEB-110, WEB-112): online status, WhatsApp, contact details and a short form,
 * in a fresh layout built from the approved components.
 */
export function ContactPage({ site }: { site: SiteContent }) {
  const whatsappUrl = safeWhatsappUrl(site.whatsappUrl);
  const details = [
    site.phone ? { icon: Phone, label: "Phone", value: site.phone, href: `tel:${site.phone.replace(/\s+/g, "")}` } : null,
    site.email ? { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` } : null,
  ].filter((d) => d !== null);
  const socials = [
    site.social.instagram ? { label: "Instagram", href: site.social.instagram } : null,
    site.social.tiktok ? { label: "TikTok", href: site.social.tiktok } : null,
  ].filter((s) => s !== null);
  const canMessage = Boolean(whatsappUrl || site.email);

  return (
    <div className="grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
      <div className="flex min-w-0 flex-col gap-6">
        <OnlineStatus online={site.online} line={site.contactLine} />

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center justify-center gap-2 self-start rounded-full bg-yellow px-8 font-semibold text-on-yellow transition-colors hover:bg-yellow-hover"
          >
            <MessageCircle aria-hidden="true" className="size-5" />
            WhatsApp a planner
          </a>
        ) : (
          // WEB-06: say so when WhatsApp isn't configured instead of showing a fake number.
          <p className="text-muted">WhatsApp isn&apos;t available right now. Use the details below.</p>
        )}

        {details.length > 0 ? (
          <ul className="flex flex-col divide-y divide-line rounded-card border border-line">
            {details.map(({ icon: Icon, label, value, href }) => (
              <li key={label}>
                <a href={href} className="flex items-center gap-4 px-4 py-4 hover:bg-surface-1 sm:px-5">
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-yellow" />
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{label}</span>
                    <span className="block font-semibold break-all">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        {socials.length > 0 ? (
          <p className="flex flex-wrap gap-x-5 gap-y-2 text-muted">
            <span>Follow us:</span>
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-text hover:text-yellow">
                {s.label}
              </a>
            ))}
          </p>
        ) : null}
      </div>

      <section aria-labelledby="contact-form-title" className="min-w-0 rounded-card border border-line bg-surface-1 p-5 sm:p-8">
        <h2 id="contact-form-title" className="text-3xl sm:text-4xl">
          Send us a message
        </h2>
        <p className="mt-2 text-muted">Questions about a trip, a booking or a school plan.</p>
        <div className="mt-6">
          {canMessage ? (
            <ContactForm whatsappUrl={whatsappUrl} email={site.email} />
          ) : (
            <p className="text-muted">Messaging isn&apos;t set up yet. Please try again later.</p>
          )}
        </div>
      </section>
    </div>
  );
}

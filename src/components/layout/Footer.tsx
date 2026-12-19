import Link from "next/link";
import { siteConfig, type NavLink } from "@/config/site";
import { Logo } from "./Logo";

function FooterColumn({ title, links }: { title: string; links: readonly NavLink[] }) {
  return (
    <div className="min-w-0">
      <h2 className="mb-4 font-sans text-xs font-semibold tracking-[0.2em] text-muted uppercase">{title}</h2>
      <ul className="flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="text-base text-text transition-colors hover:text-yellow">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** WEB-02: Explore, Follow (Instagram, TikTok, WhatsApp), Start, legal links. */
export function Footer() {
  const { footer } = siteConfig;
  return (
    <footer className="mt-auto bg-surface-1">
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="flex flex-col gap-6">
            <Logo />
            <p className="font-display text-2xl font-bold sm:text-3xl">{siteConfig.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:contents">
            <FooterColumn title="Explore" links={footer.explore} />
            <FooterColumn title="Follow" links={footer.follow} />
            <FooterColumn title="Start" links={footer.start} />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.copyright}
          </p>
          <ul className="flex gap-2">
            {footer.legal.map((link, index) => (
              <li key={link.label} className="flex gap-2">
                {index > 0 ? <span aria-hidden="true">·</span> : null}
                <Link href={link.href} className="hover:text-text">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

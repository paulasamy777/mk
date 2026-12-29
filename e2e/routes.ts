/** Public pages checked at every width (UX-11). */
export const PUBLIC_ROUTES = [
  "/",
  "/trips",
  "/trips?school=RIVERSIDE27",
  "/trips/sokhna-sea-days",
  "/trips/ras-sudr-seniors",
  "/trips/fayoum-desert-escape",
  "/trips/fayoum-desert-escape?school=RIVERSIDE27",
  "/plan-a-trip",
  "/contact",
  "/faq",
] as const;

/** UX-11: 320 small phone, 390 modern phone, 768 tablet, 1024 small laptop, 1440 desktop. */
export const WIDTHS = [320, 390, 768, 1024, 1440] as const;

/** WEB-04: private routes are noindex. */
export const PRIVATE_ROUTES = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/book/sokhna-sea-days",
  "/booking/TP-10423",
  "/pay/success",
  "/my",
  "/account",
  "/sign/demo-token",
  "/quotes/demo-quote",
  "/plan-a-trip/sent",
] as const;

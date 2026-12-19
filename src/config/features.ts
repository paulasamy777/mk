/**
 * Feature flags. Anything that is an SRS "Open" point (OP-01..OP-05) or depends on
 * unconfigured third parties stays off here. Do not flip these without the lead.
 */
export const features = {
  /**
   * WEB-61: Apple / Google Wallet buttons. Hidden until passes are configured.
   * Even when true, render a button only if GET /site reports `wallet.apple` / `wallet.google`.
   */
  walletPasses: false,
  /** OP: dedicated "For schools" page. Not decided; header links to a home section instead. */
  forSchoolsPage: false,
} as const;

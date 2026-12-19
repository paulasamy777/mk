import type { IsoDate, IsoDateTime, Piastres } from "./common";

/** SRS DSH-70 / WEB-71. Spelling is always "installment". */
export type InstallmentStatus = "due" | "overdue" | "paid";

export interface Installment {
  id: string;
  /** 1-based order. Installments are paid in order (PAY-04). */
  sequence: number;
  label: string;
  /** Face amount, never the card fee. */
  amount: Piastres;
  dueDate: IsoDate;
  status: InstallmentStatus;
  /** Trip late-fee rule result (not a card fee). 0 when none or waived. */
  lateFee: Piastres;
  paidAt: IsoDateTime | null;
}

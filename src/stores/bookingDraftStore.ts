"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  BookingCode,
  EmergencyContact,
  Gender,
  IsoDateTime,
  PaymentOption,
  Traveller,
  TravellerHealth,
} from "@/types";

/**
 * Draft of the 4-step booking flow (WEB-50..57), kept in sessionStorage so a family
 * returns to the same step after signing in (WEB-44). Cleared after payment hand-off.
 * Owner: Dev B.
 */

export type BookingStep = 1 | 2 | 3 | 4;

export type TravellerDraft = Omit<Traveller, "id" | "health" | "emergencyContact" | "gender"> & {
  /** Client-only id so list keys stay stable while editing. */
  draftId: string;
  /** Empty until the family picks one. */
  gender: Gender | "";
};

export interface SlipDraft {
  agencyTermsAccepted: boolean;
  schoolTermsAccepted: boolean;
  signatureName: string;
  guardian: { name: string; whatsapp: string } | null;
}

/** The held booking created at the end of step 2 (POST /bookings). */
export interface CreatedBookingRef {
  id: string;
  code: BookingCode;
  holdExpiresAt: IsoDateTime | null;
}

interface BookingDraftState {
  tripSlug: string | null;
  schoolCode: string | null;
  step: BookingStep;
  travellers: TravellerDraft[];
  health: TravellerHealth;
  emergencyContact: EmergencyContact;
  slip: SlipDraft;
  addonIds: string[];
  paymentOption: PaymentOption | null;
  planId: string | null;
  booking: CreatedBookingRef | null;
  /** Account that started this draft, so another account in the same tab never sees it. */
  ownerId: string | null;

  start: (tripSlug: string, schoolCode?: string | null) => void;
  goToStep: (step: BookingStep) => void;
  setTravellers: (travellers: TravellerDraft[]) => void;
  upsertTraveller: (traveller: TravellerDraft) => void;
  removeTraveller: (draftId: string) => void;
  setHealth: (health: Partial<TravellerHealth>) => void;
  setEmergencyContact: (contact: Partial<EmergencyContact>) => void;
  setSlip: (slip: Partial<SlipDraft>) => void;
  toggleAddon: (addonId: string) => void;
  setPayment: (paymentOption: PaymentOption, planId?: string | null) => void;
  setBooking: (booking: CreatedBookingRef | null) => void;
  setOwner: (ownerId: string | null) => void;
  reset: () => void;
}

const initialDraft = {
  tripSlug: null,
  schoolCode: null,
  step: 1 as BookingStep,
  travellers: [] as TravellerDraft[],
  health: { dietary: "None", medical: "None", specialRequests: "" },
  emergencyContact: { name: "", mobile: "" },
  slip: { agencyTermsAccepted: false, schoolTermsAccepted: false, signatureName: "", guardian: null },
  addonIds: [] as string[],
  paymentOption: null,
  planId: null,
  booking: null as CreatedBookingRef | null,
  ownerId: null as string | null,
};

export const useBookingDraftStore = create<BookingDraftState>()(
  persist(
    (set, get) => ({
      ...initialDraft,
      start: (tripSlug, schoolCode = null) => {
        // Starting a different trip throws away the old draft.
        if (get().tripSlug !== tripSlug) set({ ...initialDraft, tripSlug, schoolCode });
        // Same trip opened again with a school code (WEB-50): remember the code.
        else if (schoolCode && get().schoolCode !== schoolCode) set({ schoolCode });
      },
      goToStep: (step) => set({ step }),
      setTravellers: (travellers) => set({ travellers }),
      upsertTraveller: (traveller) =>
        set((state) => {
          const exists = state.travellers.some((t) => t.draftId === traveller.draftId);
          return {
            travellers: exists
              ? state.travellers.map((t) => (t.draftId === traveller.draftId ? traveller : t))
              : [...state.travellers, traveller],
          };
        }),
      removeTraveller: (draftId) =>
        set((state) => ({ travellers: state.travellers.filter((t) => t.draftId !== draftId) })),
      setHealth: (health) => set((state) => ({ health: { ...state.health, ...health } })),
      setEmergencyContact: (contact) =>
        set((state) => ({ emergencyContact: { ...state.emergencyContact, ...contact } })),
      setSlip: (slip) => set((state) => ({ slip: { ...state.slip, ...slip } })),
      toggleAddon: (addonId) =>
        set((state) => ({
          addonIds: state.addonIds.includes(addonId)
            ? state.addonIds.filter((id) => id !== addonId)
            : [...state.addonIds, addonId],
        })),
      setPayment: (paymentOption, planId = null) =>
        set({ paymentOption, planId: paymentOption === "full" ? null : planId }),
      setBooking: (booking) => set({ booking }),
      setOwner: (ownerId) => set({ ownerId }),
      reset: () => set({ ...initialDraft }),
    }),
    {
      name: "tripit-booking-draft",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);

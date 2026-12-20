"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys, type CreateBookingInput } from "@/lib/api";
import type { TravellerDraft } from "@/stores/bookingDraftStore";
import type { EmergencyContact, Gender, TravellerHealth } from "@/types";
import type { StepHealthValues } from "./StepHealth";

export function toCreateInput(
  tripSlug: string,
  schoolCode: string | null,
  travellers: TravellerDraft[],
  values: StepHealthValues,
): CreateBookingInput {
  const health: TravellerHealth = values.health;
  const emergencyContact: EmergencyContact = values.emergencyContact;
  return {
    tripSlug,
    schoolCode,
    travellers: travellers.map((t) => ({
      fullName: t.fullName,
      dateOfBirth: t.dateOfBirth,
      // Step 1 does not let the family continue without a gender.
      gender: t.gender as Gender,
      nationality: t.nationality,
      idType: t.idType,
      idNumber: t.idNumber,
      email: t.email,
      school: t.school,
      grade: t.grade,
      health,
      emergencyContact,
    })),
    addonIds: values.addonIds,
    paymentOption: values.paymentOption,
    planId: values.planId,
  };
}

/** POST /bookings at the end of step 2 (WEB-51, WEB-57): creates the held booking. */
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBookingInput) => api.bookings.create(input),
    onSuccess: (booking) => {
      queryClient.setQueryData(queryKeys.me.trip(booking.id), booking);
      void queryClient.invalidateQueries({ queryKey: queryKeys.me.trips });
    },
  });
}

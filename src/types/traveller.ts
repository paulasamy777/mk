import type { Gender, IsoDate } from "./common";
import type { SchoolRef } from "./trip";

export type IdType = "national_id" | "passport";

/** SRS WEB-52 quick choices */
export interface TravellerHealth {
  dietary: string;
  medical: string;
  specialRequests: string;
}

export interface EmergencyContact {
  name: string;
  /** Egyptian mobile, 01xxxxxxxxx or +20... */
  mobile: string;
}

/** SRS WEB-50 */
export interface Traveller {
  id: string;
  fullName: string;
  dateOfBirth: IsoDate;
  gender: Gender;
  nationality: string;
  idType: IdType;
  idNumber: string;
  email: string;
  /** Only on school trips, filled from the school code. */
  school: SchoolRef | null;
  grade: string | null;
  health: TravellerHealth;
  emergencyContact: EmergencyContact;
}

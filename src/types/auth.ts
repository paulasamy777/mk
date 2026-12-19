import type { Gender } from "./common";

/** SRS WEB-40 */
export interface Account {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  instagram: string | null;
  gender: Gender;
  emailConfirmed: boolean;
}

export interface AuthSession {
  /** Bearer token sent by the website (ENG-01). */
  token: string;
  account: Account;
}

export interface SignInInput {
  /** Email or phone (WEB-41). */
  identifier: string;
  password: string;
}

export interface SignUpInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  instagram: string | null;
  gender: Gender;
  password: string;
}

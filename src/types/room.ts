import type { IsoDateTime } from "./common";

/** SRS WEB-80: the six Room with a friend states. */
export type RoomMatchState = "not_open" | "open" | "pending" | "matched" | "declined" | "closed";

/** A traveller booked on the same trip (WEB-81). */
export interface RoomFriend {
  travellerId: string;
  fullName: string;
  school: string | null;
}

export interface RoomMatch {
  state: RoomMatchState;
  opensAt: IsoDateTime | null;
  closesAt: IsoDateTime | null;
  peerLimit: number;
  /** Who this traveller picked (pending / matched / declined). */
  pickedFriend: RoomFriend | null;
  /** Mutual match, only when state is "matched". */
  matchedWith: RoomFriend | null;
  /** Travellers on the same trip who can still be picked (state "open" or "declined"). */
  candidates: RoomFriend[];
}

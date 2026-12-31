export interface GuestRsvp {
  phoneNumber: string;
  initial: string;
  name: string;
  rsvp: string;
  countInvite: number;
  countConform: number;
  comment: string;
  wish: string;
  inviteCode: string;
}

export type LookupProblem = "missing" | "many" | "down";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  /** Why no guest came back: not in the sheet, on more than one invitation, or the sheet did not answer. */
  reason?: LookupProblem;
  message?: string;
}

export interface UpdateRsvpPayload {
  /** Or the mobile number they gave, for a guest without a code. */
  inviteCode: string;
  rsvp: string;
  countConform: number;
  comment: string;
  wish: string;
  phoneNumber?: string;
}


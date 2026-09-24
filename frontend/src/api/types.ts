// Shapes mirror the planned backend (Pydantic) models. Keep them in sync by hand.
// Money is always integer euro cents (EUR); never floats.

export type Role = 'admin' | 'guide' | 'member'

export type ActivityType = 'via-ferrata' | 'hiking' | 'canyoning' | 'emtb'

/** A tour can have several guides (leaders); everyone else is a participant. */
export type ParticipantRole = 'leader' | 'participant'

export interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  role: Role
  /** ISO date */
  joinedAt: string
  /** ISO date of the most recent past activity, maintained by the backend on every activity write */
  lastActivityDate?: string
  activityCount: number
  /** Total still owed across all tours, in cents */
  balanceCents: number
  /** Hidden from lists; history and payments are kept */
  archived?: boolean
  /** Personal data removed on request (GDPR); implies archived */
  erased?: boolean
}

export interface Participant {
  memberId: string
  name: string
  role: ParticipantRole
  /** Personal price for this tour (discount), overrides the tour price */
  priceCents?: number
  /** Amount paid so far */
  paidCents: number
  erased?: boolean
}

export interface Activity {
  id: string
  title: string
  type: ActivityType
  location: string
  /** ISO 3166-1 alpha-2, displayed via Intl.DisplayNames in the UI language */
  countryCode: string
  /** ISO dates, inclusive */
  startDate: string
  endDate: string
  /** e.g. via ferrata grade "B/C — C/D" */
  grade?: string
  notes?: string
  /** Price per participant (guides don't pay); undefined means free */
  priceCents?: number
  participants: Participant[]
}

/** An activity as seen from one member's history (GET /members/{id}/activities) */
export interface MemberActivity extends Omit<Activity, 'id' | 'notes'> {
  activityId: string
  /** The member's own role on this tour */
  role: ParticipantRole
}

/** Body for creating or updating a member (POST /members, PUT /members/{id}) */
export interface MemberInput {
  firstName: string
  lastName: string
  email: string
  phone?: string
  role: Role
  joinedAt: string
}

export interface ParticipantInput {
  memberId: string
  role: ParticipantRole
  priceCents?: number
  paidCents: number
}

/** Body for creating or updating a tour (POST /activities, PUT /activities/{id}) */
export interface ActivityInput {
  title: string
  type: ActivityType
  location: string
  countryCode: string
  startDate: string
  endDate: string
  grade?: string
  notes?: string
  priceCents?: number
  participants: ParticipantInput[]
}

/** One member's open balance (GET /reports/balances) */
export interface Balance {
  member: Member
  items: { activityId: string; title: string; startDate: string; dueCents: number; paidCents: number; owedCents: number }[]
}

/** Thrown by the API on invalid input; `field` names the form field at fault. */
export class ApiError extends Error {
  code: 'duplicate-email' | 'not-found' | 'invalid'
  field?: string

  constructor(code: ApiError['code'], field?: string) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.field = field
  }
}

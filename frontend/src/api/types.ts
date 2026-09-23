// Shapes mirror the planned backend (Pydantic) models. Keep them in sync by hand.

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
}

export interface Participant {
  memberId: string
  name: string
  role: ParticipantRole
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
  participants: Participant[]
}

/** An activity as seen from one member's history (GET /members/{id}/activities) */
export interface MemberActivity extends Omit<Activity, 'id' | 'notes'> {
  activityId: string
  /** The member's own role on this tour */
  role: ParticipantRole
}

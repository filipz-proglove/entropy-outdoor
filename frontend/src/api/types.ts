// Shapes mirror the planned backend (Pydantic) models. Keep them in sync by hand.

export type Role = 'admin' | 'guide' | 'member'

export type ActivityType = 'via-ferrata' | 'hiking' | 'canyoning' | 'emtb'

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
  /** ISO date of the most recent activity, maintained by the backend on every activity write */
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
  country: string
  /** ISO dates, inclusive */
  startDate: string
  endDate: string
  grade?: string
  notes?: string
  participants: Participant[]
}

/** An activity as seen from a member's history */
export interface MemberActivity {
  activityId: string
  title: string
  type: ActivityType
  location: string
  startDate: string
  endDate: string
  role: ParticipantRole
}

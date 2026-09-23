import { seedActivities, seedMembers } from './mockData'
import type { Activity, Member, MemberActivity, Role } from './types'

// In-memory stand-in for the REST API. Each function matches a planned endpoint,
// so swapping to fetch() later only touches this file.

const delay = <T>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 150))

const membersById = new Map(seedMembers.map((m) => [m.id, m]))

const fullName = (id: string) => {
  const m = membersById.get(id)
  return m ? `${m.firstName} ${m.lastName}` : 'Unknown'
}

const activities: Activity[] = seedActivities.map(({ leaderId, participantIds, ...a }) => ({
  ...a,
  participants: [
    { memberId: leaderId, name: fullName(leaderId), role: 'leader' as const },
    ...participantIds.map((id) => ({ memberId: id, name: fullName(id), role: 'participant' as const })),
  ],
}))

const today = new Date().toISOString().slice(0, 10)

function historyOf(memberId: string): MemberActivity[] {
  return activities
    .flatMap((a) => {
      const p = a.participants.find((x) => x.memberId === memberId)
      return p
        ? [{ activityId: a.id, title: a.title, type: a.type, location: a.location, startDate: a.startDate, endDate: a.endDate, role: p.role }]
        : []
    })
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
}

function toMember(id: string): Member | undefined {
  const seed = membersById.get(id)
  if (!seed) return undefined
  const past = historyOf(id).filter((h) => h.startDate <= today)
  return { ...seed, activityCount: past.length, lastActivityDate: past[0]?.startDate }
}

// GET /members
export const listMembers = () =>
  delay(seedMembers.map((m) => toMember(m.id)!).sort((a, b) => a.lastName.localeCompare(b.lastName)))

// GET /members/{id}
export const getMember = (id: string) => delay(toMember(id) ?? null)

// GET /members/{id}/activities
export const listMemberActivities = (id: string) => delay(historyOf(id))

// GET /activities
export const listActivities = () =>
  delay([...activities].sort((a, b) => b.startDate.localeCompare(a.startDate)))

// GET /activities/{id}
export const getActivity = (id: string) => delay(activities.find((a) => a.id === id) ?? null)

// GET /reports/inactive?since=YYYY-MM-DD
export const listInactiveMembers = async (since: string) =>
  (await listMembers())
    .filter((m) => !m.lastActivityDate || m.lastActivityDate < since)
    .sort((a, b) => (a.lastActivityDate ?? '').localeCompare(b.lastActivityDate ?? ''))

// GET /me — the backend resolves the member from the JWT. The mock matches by email and
// falls back to a bare profile for Cognito users that aren't in the demo data.
export const getMe = async (session: { id: string; email: string; firstName: string; lastName: string; role: Role }) => {
  const seed = seedMembers.find((m) => m.email.toLowerCase() === session.email.toLowerCase())
  if (seed) return delay(toMember(seed.id)!)
  return delay<Member>({ ...session, joinedAt: today, activityCount: 0 })
}

import { lastSign, todayIso } from '../lib/format'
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

const activities: Activity[] = seedActivities.map(({ leaderIds, participantIds, ...a }) => ({
  ...a,
  participants: [
    ...leaderIds.map((id) => ({ memberId: id, name: fullName(id), role: 'leader' as const })),
    ...participantIds.map((id) => ({ memberId: id, name: fullName(id), role: 'participant' as const })),
  ],
}))

function historyOf(memberId: string): MemberActivity[] {
  return activities
    .flatMap(({ id, notes: _notes, ...a }) => {
      const p = a.participants.find((x) => x.memberId === memberId)
      return p ? [{ ...a, activityId: id, role: p.role }] : []
    })
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
}

function toMember(id: string): Member | undefined {
  const seed = membersById.get(id)
  if (!seed) return undefined
  const today = todayIso()
  const past = historyOf(id).filter((h) => h.startDate <= today)
  return { ...seed, activityCount: past.length, lastActivityDate: past[0]?.startDate }
}

// GET /members
export const listMembers = () => delay(seedMembers.map((m) => toMember(m.id)!))

// GET /members/{id}
export const getMember = (id: string) => delay(toMember(id) ?? null)

// GET /members/{id}/activities
export const listMemberActivities = (id: string) => delay(historyOf(id))

// GET /activities
export const listActivities = () =>
  delay([...activities].sort((a, b) => b.startDate.localeCompare(a.startDate)))

// GET /activities/{id} — the backend returns it to staff, and to members only if they took part.
export const getActivity = (id: string) => delay(activities.find((a) => a.id === id) ?? null)

// GET /reports/inactive?since=YYYY-MM-DD — nobody since `since`, counting the join date,
// so people who only just joined are not treated as lapsed.
export const listInactiveMembers = async (since: string) =>
  (await listMembers()).filter((m) => lastSign(m) < since).sort((a, b) => lastSign(a).localeCompare(lastSign(b)))

// GET /me — the backend resolves the member from the JWT. The mock matches by email and
// falls back to a bare profile for Cognito users that aren't in the demo data.
export const getMe = async (session: { id: string; email: string; firstName: string; lastName: string; role: Role }) => {
  const seed = seedMembers.find((m) => m.email.toLowerCase() === session.email.toLowerCase())
  if (seed) return delay(toMember(seed.id)!)
  return delay<Member>({ ...session, joinedAt: todayIso(), activityCount: 0 })
}

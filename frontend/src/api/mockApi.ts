import { lastSign, todayIso } from '../lib/format'
import { dueCents, owedCents } from '../lib/money'
import { seedActivities, seedMembers } from './mockData'
import {
  ApiError,
  type Activity,
  type ActivityInput,
  type Balance,
  type Member,
  type MemberActivity,
  type MemberInput,
  type ParticipantInput,
  type Role,
} from './types'

// In-memory stand-in for the REST API, persisted to localStorage so demo edits survive
// a reload. Each exported function matches a planned endpoint, so swapping to fetch()
// later only touches this file.

interface StoredMember extends MemberInput {
  id: string
  archived?: boolean
  erased?: boolean
}

interface StoredActivity extends Omit<ActivityInput, 'participants'> {
  id: string
  participants: ParticipantInput[]
}

interface Store {
  members: StoredMember[]
  activities: StoredActivity[]
}

const STORE_KEY = 'entropy.demoStore.v1'

function seedStore(): Store {
  return {
    members: seedMembers.map((m) => ({ ...m })),
    activities: seedActivities.map(({ leaderIds, participantIds, unpaid = {}, ...a }) => ({
      ...a,
      participants: [
        ...leaderIds.map((memberId) => ({ memberId, role: 'leader' as const, paidCents: 0 })),
        ...participantIds.map((memberId) => ({
          memberId,
          role: 'participant' as const,
          paidCents: memberId in unpaid ? unpaid[memberId] : (a.priceCents ?? 0),
        })),
      ],
    })),
  }
}

function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) return JSON.parse(raw) as Store
  } catch {
    // fall through to seed data
  }
  return seedStore()
}

let store = loadStore()

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store))
  } catch {
    // storage full or blocked: edits last until reload
  }
}

/** Throws away demo edits and restores the original demo data. */
export function resetDemoData() {
  store = seedStore()
  try {
    localStorage.removeItem(STORE_KEY)
  } catch {
    // ignore
  }
}

const delay = <T>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 150))
const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const findMember = (id: string) => store.members.find((m) => m.id === id)
const fullName = (m?: StoredMember) => (m ? `${m.firstName} ${m.lastName}`.trim() : '')

function toActivity(a: StoredActivity): Activity {
  return {
    ...a,
    participants: a.participants.map((p) => {
      const m = findMember(p.memberId)
      return { ...p, name: fullName(m), erased: m?.erased }
    }),
  }
}

function historyOf(memberId: string): MemberActivity[] {
  return store.activities
    .flatMap((stored) => {
      const { id, notes: _notes, ...a } = toActivity(stored)
      const p = a.participants.find((x) => x.memberId === memberId)
      return p ? [{ ...a, activityId: id, role: p.role }] : []
    })
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
}

function balanceItems(memberId: string): Balance['items'] {
  return store.activities
    .flatMap((a) => {
      const p = a.participants.find((x) => x.memberId === memberId)
      if (!p) return []
      const owed = owedCents(a, p)
      return owed > 0
        ? [{ activityId: a.id, title: a.title, startDate: a.startDate, dueCents: dueCents(a, p), paidCents: p.paidCents, owedCents: owed }]
        : []
    })
    .sort((x, y) => x.startDate.localeCompare(y.startDate))
}

function toMember(seed: StoredMember): Member {
  const today = todayIso()
  const past = historyOf(seed.id).filter((h) => h.startDate <= today)
  return {
    ...seed,
    activityCount: past.length,
    lastActivityDate: past[0]?.startDate,
    balanceCents: balanceItems(seed.id).reduce((sum, i) => sum + i.owedCents, 0),
  }
}

function validateMember(input: MemberInput, id?: string) {
  const email = input.email.trim().toLowerCase()
  if (!input.firstName.trim()) throw new ApiError('invalid', 'firstName')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError('invalid', 'email')
  if (store.members.some((m) => m.id !== id && !m.erased && m.email.toLowerCase() === email))
    throw new ApiError('duplicate-email', 'email')
}

function cleanMember(input: MemberInput): MemberInput {
  return {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || undefined,
    role: input.role,
    joinedAt: input.joinedAt,
  }
}

function validateActivity(input: ActivityInput) {
  if (!input.title.trim()) throw new ApiError('invalid', 'title')
  if (!input.location.trim()) throw new ApiError('invalid', 'location')
  if (!input.startDate) throw new ApiError('invalid', 'startDate')
  if (!input.endDate || input.endDate < input.startDate) throw new ApiError('invalid', 'endDate')
  if (!input.participants.some((p) => p.role === 'leader')) throw new ApiError('invalid', 'guides')
}

function cleanActivity(input: ActivityInput): Omit<StoredActivity, 'id'> {
  // One entry per member; a guide listed twice stays a guide.
  const byMember = new Map<string, ParticipantInput>()
  for (const p of input.participants) {
    const existing = byMember.get(p.memberId)
    if (!existing || p.role === 'leader') byMember.set(p.memberId, p)
  }
  return {
    ...input,
    title: input.title.trim(),
    location: input.location.trim(),
    grade: input.grade?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    participants: [...byMember.values()].map((p) =>
      p.role === 'leader' ? { memberId: p.memberId, role: 'leader', paidCents: 0 } : p,
    ),
  }
}

// ── Members ──────────────────────────────────────────────────────────────

// GET /members?archived=true|false
export const listMembers = (opts: { archived?: boolean } = {}) =>
  delay(store.members.filter((m) => Boolean(m.archived) === Boolean(opts.archived)).map(toMember))

// GET /members/{id}
export const getMember = (id: string) => {
  const m = findMember(id)
  return delay(m ? toMember(m) : null)
}

// POST /members
export const createMember = async (input: MemberInput) => {
  validateMember(input)
  const member: StoredMember = { id: newId('m'), ...cleanMember(input) }
  store.members.push(member)
  save()
  return delay(toMember(member))
}

// PUT /members/{id}
export const updateMember = async (id: string, input: MemberInput) => {
  const m = findMember(id)
  if (!m) throw new ApiError('not-found')
  validateMember(input, id)
  Object.assign(m, cleanMember(input))
  save()
  return delay(toMember(m))
}

// POST /members/{id}/archive · POST /members/{id}/restore
export const setMemberArchived = async (id: string, archived: boolean) => {
  const m = findMember(id)
  if (!m || m.erased) throw new ApiError('not-found')
  m.archived = archived
  save()
  return delay(toMember(m))
}

// POST /members/{id}/erase — GDPR erasure: personal data removed; tour participation and
// payment records stay (anonymised) because they are the club's bookkeeping.
export const eraseMember = async (id: string) => {
  const m = findMember(id)
  if (!m) throw new ApiError('not-found')
  Object.assign(m, { firstName: '', lastName: '', email: '', phone: undefined, archived: true, erased: true })
  save()
  return delay(null)
}

// GET /members/{id}/activities
export const listMemberActivities = (id: string) => delay(historyOf(id))

// ── Activities ───────────────────────────────────────────────────────────

// GET /activities
export const listActivities = () =>
  delay(store.activities.map(toActivity).sort((a, b) => b.startDate.localeCompare(a.startDate)))

// GET /activities/{id} — the backend returns it to staff, and to members only if they took part.
export const getActivity = (id: string) => {
  const a = store.activities.find((x) => x.id === id)
  return delay(a ? toActivity(a) : null)
}

// POST /activities
export const createActivity = async (input: ActivityInput) => {
  validateActivity(input)
  const activity: StoredActivity = { id: newId('a'), ...cleanActivity(input) }
  store.activities.push(activity)
  save()
  return delay(toActivity(activity))
}

// PUT /activities/{id}
export const updateActivity = async (id: string, input: ActivityInput) => {
  const i = store.activities.findIndex((x) => x.id === id)
  if (i < 0) throw new ApiError('not-found')
  validateActivity(input)
  store.activities[i] = { id, ...cleanActivity(input) }
  save()
  return delay(toActivity(store.activities[i]))
}

// DELETE /activities/{id}
export const deleteActivity = async (id: string) => {
  store.activities = store.activities.filter((x) => x.id !== id)
  save()
  return delay(null)
}

// PATCH /activities/{id}/participants/{memberId} — record a payment or a personal price
export const updatePayment = async (
  activityId: string,
  memberId: string,
  change: { paidCents?: number; priceCents?: number | null },
) => {
  const a = store.activities.find((x) => x.id === activityId)
  const p = a?.participants.find((x) => x.memberId === memberId)
  if (!a || !p) throw new ApiError('not-found')
  if (change.paidCents !== undefined) p.paidCents = Math.max(0, change.paidCents)
  if (change.priceCents === null) delete p.priceCents
  else if (change.priceCents !== undefined) p.priceCents = Math.max(0, change.priceCents)
  save()
  return delay(toActivity(a))
}

// ── Reports ──────────────────────────────────────────────────────────────

// GET /reports/inactive?since=YYYY-MM-DD — nobody since `since`, counting the join date,
// so people who only just joined are not treated as lapsed.
export const listInactiveMembers = async (since: string) =>
  (await listMembers()).filter((m) => lastSign(m) < since).sort((a, b) => lastSign(a).localeCompare(lastSign(b)))

// GET /reports/balances — everyone who still owes money, archived members included
// (an archived member can still owe for past tours).
export const listBalances = () =>
  delay<Balance[]>(
    store.members
      .map((m) => ({ member: toMember(m), items: balanceItems(m.id) }))
      .filter((b) => b.items.length > 0)
      .sort((x, y) => y.member.balanceCents - x.member.balanceCents),
  )

// GET /me — the backend resolves the member from the JWT. The mock matches by email and
// falls back to a bare profile for Cognito users that aren't in the demo data.
export const getMe = async (session: { id: string; email: string; firstName: string; lastName: string; role: Role }) => {
  const seed = store.members.find((m) => !m.erased && m.email.toLowerCase() === session.email.toLowerCase())
  if (seed) return delay(toMember(seed))
  return delay<Member>({ ...session, joinedAt: todayIso(), activityCount: 0, balanceCents: 0 })
}

// GET /me/balance
export const getBalanceOf = (memberId: string) => delay(balanceItems(memberId))

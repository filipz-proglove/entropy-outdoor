import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { SessionUser } from '../auth/AuthContext'
import * as api from './mockApi'
import type { ActivityInput, MemberInput } from './types'

/** True while the app runs on the made-up data in mockData.ts. Flip when the real API is wired in. */
export const isDemoData = true

// ── Reads ────────────────────────────────────────────────────────────────

export const useMembers = (opts: { archived?: boolean } = {}) =>
  useQuery({ queryKey: ['members', { archived: Boolean(opts.archived) }], queryFn: () => api.listMembers(opts) })

export const useMember = (id: string) =>
  useQuery({ queryKey: ['member', id], queryFn: () => api.getMember(id) })

export const useMemberActivities = (id: string | undefined) =>
  useQuery({
    queryKey: ['member', id, 'activities'],
    queryFn: () => api.listMemberActivities(id!),
    enabled: Boolean(id),
  })

export const useMemberBalance = (id: string | undefined) =>
  useQuery({ queryKey: ['member', id, 'balance'], queryFn: () => api.getBalanceOf(id!), enabled: Boolean(id) })

export const useActivities = () => useQuery({ queryKey: ['activities'], queryFn: api.listActivities })

export const useActivity = (id: string) =>
  useQuery({ queryKey: ['activity', id], queryFn: () => api.getActivity(id) })

export const useInactiveMembers = (since: string) =>
  useQuery({ queryKey: ['reports', 'inactive', since], queryFn: () => api.listInactiveMembers(since) })

export const useBalances = () => useQuery({ queryKey: ['reports', 'balances'], queryFn: api.listBalances })

export const useMe = (session: SessionUser) =>
  useQuery({ queryKey: ['me', session.id], queryFn: () => api.getMe(session) })

// ── Writes ───────────────────────────────────────────────────────────────
// Every write can change counts, balances and statuses shown elsewhere, so refresh everything.
// The data set is small (≤ 2,000 members), so this stays cheap.

function useWrite<TArgs, TResult>(fn: (args: TArgs) => Promise<TResult>) {
  const client = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => client.invalidateQueries() })
}

export const useCreateMember = () => useWrite((input: MemberInput) => api.createMember(input))
export const useUpdateMember = () =>
  useWrite(({ id, input }: { id: string; input: MemberInput }) => api.updateMember(id, input))
export const useArchiveMember = () =>
  useWrite(({ id, archived }: { id: string; archived: boolean }) => api.setMemberArchived(id, archived))
export const useEraseMember = () => useWrite((id: string) => api.eraseMember(id))

export const useCreateActivity = () => useWrite((input: ActivityInput) => api.createActivity(input))
export const useUpdateActivity = () =>
  useWrite(({ id, input }: { id: string; input: ActivityInput }) => api.updateActivity(id, input))
export const useDeleteActivity = () => useWrite((id: string) => api.deleteActivity(id))
export const useUpdatePayment = () =>
  useWrite(
    ({ activityId, memberId, change }: { activityId: string; memberId: string; change: { paidCents?: number; priceCents?: number | null } }) =>
      api.updatePayment(activityId, memberId, change),
  )

export function useResetDemoData() {
  const client = useQueryClient()
  return () => {
    api.resetDemoData()
    void client.invalidateQueries()
  }
}

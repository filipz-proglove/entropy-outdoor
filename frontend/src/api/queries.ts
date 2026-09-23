import { useQuery } from '@tanstack/react-query'
import type { SessionUser } from '../auth/AuthContext'
import * as api from './mockApi'

export const useMembers = () => useQuery({ queryKey: ['members'], queryFn: api.listMembers })

export const useMember = (id: string) =>
  useQuery({ queryKey: ['members', id], queryFn: () => api.getMember(id) })

export const useMemberActivities = (id: string | undefined) =>
  useQuery({
    queryKey: ['members', id, 'activities'],
    queryFn: () => api.listMemberActivities(id!),
    enabled: Boolean(id),
  })

export const useActivities = () => useQuery({ queryKey: ['activities'], queryFn: api.listActivities })

export const useActivity = (id: string) =>
  useQuery({ queryKey: ['activities', id], queryFn: () => api.getActivity(id) })

export const useInactiveMembers = (since: string) =>
  useQuery({ queryKey: ['reports', 'inactive', since], queryFn: () => api.listInactiveMembers(since) })

export const useMe = (session: SessionUser) =>
  useQuery({ queryKey: ['me', session.id], queryFn: () => api.getMe(session) })


/** True while the app runs on the made-up data in mockData.ts. Flip when the real API is wired in. */
export const isDemoData = true

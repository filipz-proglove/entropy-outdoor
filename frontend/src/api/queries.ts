import { useQuery } from '@tanstack/react-query'
import * as api from './mockApi'

export const useMembers = () => useQuery({ queryKey: ['members'], queryFn: api.listMembers })

export const useMember = (id: string) =>
  useQuery({ queryKey: ['members', id], queryFn: () => api.getMember(id) })

export const useMemberActivities = (id: string) =>
  useQuery({ queryKey: ['members', id, 'activities'], queryFn: () => api.listMemberActivities(id) })

export const useActivities = () => useQuery({ queryKey: ['activities'], queryFn: api.listActivities })

export const useActivity = (id: string) =>
  useQuery({ queryKey: ['activities', id], queryFn: () => api.getActivity(id) })

export const useInactiveMembers = (since: string) =>
  useQuery({ queryKey: ['reports', 'inactive', since], queryFn: () => api.listInactiveMembers(since) })

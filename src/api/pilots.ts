import client from './client'
import type { Pilot, PaginatedResponse } from '../types'

export interface PilotFilters {
  search?: string
  faction?: number
  page?: number
}

export const pilotKeys = {
  all: ['pilots'] as const,
  list: (filters: PilotFilters) => ['pilots', 'list', filters] as const,
  detail: (slug: string) => ['pilots', 'detail', slug] as const,
}

export function fetchPilots(filters: PilotFilters = {}) {
  return client
    .get<PaginatedResponse<Pilot>>('/wiki/pilots/', { params: filters })
    .then((r) => r.data)
}

export function fetchPilot(slug: string) {
  return client.get<Pilot>(`/wiki/pilots/${slug}/`).then((r) => r.data)
}

export function createPilot(data: FormData) {
  return client.post<Pilot>('/wiki/pilots/', data).then((r) => r.data)
}

export function updatePilot(slug: string, data: FormData) {
  return client.patch<Pilot>(`/wiki/pilots/${slug}/`, data).then((r) => r.data)
}

export function deletePilot(slug: string) {
  return client.delete(`/wiki/pilots/${slug}/`)
}

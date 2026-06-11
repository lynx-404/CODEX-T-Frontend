import client from './client'
import type { Faction, PaginatedResponse } from '../types'

export interface FactionFilters {
  search?: string
  page?: number
}

export const factionKeys = {
  all: ['factions'] as const,
  list: (filters: FactionFilters) => ['factions', 'list', filters] as const,
  detail: (slug: string) => ['factions', 'detail', slug] as const,
}

export function fetchFactions(filters: FactionFilters = {}) {
  return client
    .get<PaginatedResponse<Faction>>('/wiki/factions/', { params: filters })
    .then((r) => r.data)
}

export function fetchFaction(slug: string) {
  return client.get<Faction>(`/wiki/factions/${slug}/`).then((r) => r.data)
}

export function createFaction(data: FormData) {
  return client.post<Faction>('/wiki/factions/', data).then((r) => r.data)
}

export function updateFaction(slug: string, data: FormData) {
  return client.patch<Faction>(`/wiki/factions/${slug}/`, data).then((r) => r.data)
}

export function deleteFaction(slug: string) {
  return client.delete(`/wiki/factions/${slug}/`)
}

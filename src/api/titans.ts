import client from './client'
import type { Titan, PaginatedResponse } from '../types'

export interface TitanFilters {
  search?: string
  role?: Titan['role']  // Cambiado: class → role
  faction?: number
  page?: number
}

export const titanKeys = {
  all: ['titans'] as const,
  list: (filters: TitanFilters) => ['titans', 'list', filters] as const,
  detail: (slug: string) => ['titans', 'detail', slug] as const,
}

export function fetchTitans(filters: TitanFilters = {}) {
  return client
    .get<PaginatedResponse<Titan>>('/wiki/titans/', { params: filters })
    .then((r) => r.data)
}

export function fetchTitan(slug: string) {
  return client.get<Titan>(`/wiki/titans/${slug}/`).then((r) => r.data)  // ← / al final
}

export function createTitan(data: FormData) {
  return client.post<Titan>('/wiki/titans/', data).then((r) => r.data)
}

export function updateTitan(slug: string, data: FormData) {
  return client.patch<Titan>(`/wiki/titans/${slug}/`, data).then((r) => r.data)  // ← / al final
}

export function deleteTitan(slug: string) {
  return client.delete(`/wiki/titans/${slug}/`)  // ← / al final
}
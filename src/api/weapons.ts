import client from './client'
import type { WeaponKit, PaginatedResponse } from '../types'

export interface WeaponFilters {
  search?: string
  weapon_type?: WeaponKit['weapon_type']
  page?: number
}

export const weaponKeys = {
  all: ['weapons'] as const,
  list: (filters: WeaponFilters) => ['weapons', 'list', filters] as const,
  detail: (slug: string) => ['weapons', 'detail', slug] as const,
}

export function fetchWeapons(filters: WeaponFilters = {}) {
  return client
    .get<PaginatedResponse<WeaponKit>>('/wiki/weapons/', { params: filters })
    .then((r) => r.data)
}

export function fetchWeapon(slug: string) {
  return client.get<WeaponKit>(`/wiki/weapons/${slug}/`).then((r) => r.data)
}

export function createWeapon(data: FormData) {
  return client.post<WeaponKit>('/wiki/weapons/', data).then((r) => r.data)
}

export function updateWeapon(slug: string, data: FormData) {
  return client.patch<WeaponKit>(`/wiki/weapons/${slug}/`, data).then((r) => r.data)
}

export function deleteWeapon(slug: string) {
  return client.delete(`/wiki/weapons/${slug}/`)
}

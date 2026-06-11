import client from './client'
import type { Revision, PaginatedResponse } from '../types'

export interface RevisionFilters {
  entity_type?: Revision['entity_type']
  entity_id?: number
  page?: number
}

export const revisionKeys = {
  all: ['revisions'] as const,
  list: (filters: RevisionFilters) => ['revisions', 'list', filters] as const,
}

export function fetchRevisions(filters: RevisionFilters = {}) {
  return client
    .get<PaginatedResponse<Revision>>('/revisions/', { params: filters })
    .then((r) => r.data)
}

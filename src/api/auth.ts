import client from './client'
import type { User } from '../types'

export function fetchMe() {
  return client.get<User>('/auth/me/').then((r) => r.data)
}

export function updateMe(data: FormData) {
  return client.patch<User>('/auth/me/', data).then((r) => r.data)
}

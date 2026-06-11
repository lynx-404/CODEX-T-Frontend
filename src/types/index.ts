export interface User {
  id: number
  username: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
  bio: string | null
  avatar_url: string | null
  created_at: string
}

export interface TitanStats {
  durability: number
  mobility: number
  damage: number
}

export interface TitanAbility {
  name: string
  description: string
}

export interface Titan {
  id: number
  name: string
  slug: string
  role: 'assault' | 'arc' | 'ogre' | 'stryder'
  description: string
  lore: string
  durability: number
  mobility: number
  damage: number
  abilities: TitanAbility[]
  faction: Faction | null
  is_published: boolean
  image_url: string | null
  created_at: string
  updated_at: string
}

export interface Pilot {
  id: number
  name: string
  slug: string
  description: string
  lore: string
  health: number
  speed: number
  tactical_ability: { name: string; description: string; cooldown: number | null } | null
  passive_ability: { name: string; description: string; cooldown: number | null } | null
  anti_titan_weapon: string
  faction: Faction | null
  titan_affinity: Titan | null
  image_url: string | null
  created_at: string
  updated_at: string
  is_published: boolean
}

export interface Faction {
  id: number
  name: string
  slug: string
  description: string
  lore: string
  leader: string | null
  logo_url: string | null
  created_at: string
}

export interface WeaponMod {
  id: number
  name: string
  slot: 'optic' | 'barrel' | 'stock' | 'underbarrel' | 'tactical'
  description: string
}

export interface WeaponKit {
  id: number
  name: string
  slug: string
  description: string
  weapon_type: 'assault' | 'smg' | 'lmg' | 'sniper' | 'shotgun' | 'pistol' | 'grenadier' | 'anti-titan'
  damage: number
  fire_rate: number
  reload_time: number
  ammo_capacity: number
  mods: WeaponMod[]
  image_url: string | null
  compatible_titans: Titan[]
  created_at: string
  updated_at: string
  is_published: boolean
}

export interface Revision {
  id: number
  entity_type: 'titan' | 'pilot' | 'weapon_kit' | 'faction'
  entity_id: number
  entity_name: string
  diff: Record<string, { old: unknown; new: unknown }>
  change_summary: string | null
  author: Pick<User, 'id' | 'username' | 'avatar_url'>
  created_at: string
}

export interface PaginatedResponse<T> {
  results: T[]
  count: number
  next: string | null
  previous: string | null
  total_pages: number  // ← AGREGADO
  page: number         // ← AGREGADO
}
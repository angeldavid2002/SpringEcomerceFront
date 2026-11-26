import type { Role } from '@/types'

/** Contratos de usuario y direcciones sincronizados con el backend. */
export interface UserResponse {
  id: number
  name: string
  lastName: string
  email: string
  role: Role
  active: boolean
  emailVerified: boolean
  created: string
  updated: string
}

export interface ProfilePatch {
  name: string
  lastName: string
  email: string
}

export interface Address {
  id: number
  userId: number
  street: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface AddressCreate {
  street: string
  city: string
  state?: string
  zipCode?: string
  country: string
}

export type AddressUpdate = AddressCreate
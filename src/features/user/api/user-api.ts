import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/api/http'
import type { Address, AddressCreate, AddressUpdate, ProfilePatch, UserResponse } from '../types'

export const userApi = {
  me: () => apiGet<UserResponse>('/users/me'),
  updateMe: (body: ProfilePatch) => apiPatch<UserResponse>('/users/me', body),
  addressesMe: () => apiGet<Address[]>('/addresses/me'),
  createAddress: (userId: number, body: AddressCreate) =>
    apiPost<Address>(`/addresses?userId=${userId}`, body),
  updateAddress: (id: number, body: AddressUpdate) =>
    apiPut<Address>(`/addresses/${id}`, body),
  deleteAddress: (id: number) => apiDelete<void>(`/addresses/${id}`),
  users: () => apiGet<UserResponse[]>('/users'),
  deactivateUser: (id: number) => apiPatch<UserResponse>(`/users/${id}/deactivate`),
  deleteUser: (id: number) => apiDelete<void>(`/users/${id}`),
}

export const userQueryKeys = {
  all: ['user'] as const,
  me: () => ['user', 'me'] as const,
  addresses: () => ['user', 'addresses'] as const,
  users: () => ['user', 'list'] as const,
} as const
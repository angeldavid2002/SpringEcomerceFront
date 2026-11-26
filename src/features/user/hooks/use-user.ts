import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userApi, userQueryKeys } from '../api/user-api'
import { useAuthStore } from '@/features/auth/store/auth-store'
import type { AddressCreate, AddressUpdate, ProfilePatch } from '../types'

const invalidate = (queryClient: ReturnType<typeof useQueryClient>) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: userQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }),
  ])

export const useAddresses = (enabled = true) =>
  useQuery({
    queryKey: userQueryKeys.addresses(),
    queryFn: userApi.addressesMe,
    enabled,
    staleTime: 1000 * 60,
  })

export const useUpdateProfile = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ProfilePatch) => userApi.updateMe(body),
    onSuccess: async (updated) => {
      useAuthStore.getState().setUser({
        id: updated.id,
        name: updated.name,
        lastName: updated.lastName,
        email: updated.email,
        role: updated.role,
        active: updated.active,
        emailVerified: updated.emailVerified,
        created: updated.created,
        updated: updated.updated,
      })
      await invalidate(queryClient)
    },
  })
}

export const useCreateAddress = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, body }: { userId: number; body: AddressCreate }) =>
      userApi.createAddress(userId, body),
    onSuccess: () => invalidate(queryClient),
  })
}

export const useUpdateAddress = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: AddressUpdate }) =>
      userApi.updateAddress(id, body),
    onSuccess: () => invalidate(queryClient),
  })
}

export const useDeleteAddress = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => userApi.deleteAddress(id),
    onSuccess: () => invalidate(queryClient),
  })
}

export const useUsers = (enabled = true) =>
  useQuery({
    queryKey: userQueryKeys.users(),
    queryFn: userApi.users,
    enabled,
    staleTime: 1000 * 60,
  })

export const useDeactivateUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => userApi.deactivateUser(id),
    onSuccess: () => invalidate(queryClient),
  })
}

export const useDeleteUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => userApi.deleteUser(id),
    onSuccess: () => invalidate(queryClient),
  })
}
import { QueryClient } from '@tanstack/react-query'

/** Cliente React Query con políticas alineadas al AGENTS (staleTime 5min). */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = (error as { status?: number })?.status
        // No reintentar 4xx salvo 408/429
        if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) {
          return false
        }
        return failureCount < 2
      },
    },
    mutations: {
      retry: false,
    },
  },
})

export const queryKeys = {
  all: ['app'] as const,
} as const
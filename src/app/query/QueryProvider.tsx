import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data is considered fresh for 60s to avoid refetching on every mount.
        staleTime: 60_000,
        // One retry smooths over a flaky network without hiding real errors for long.
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  })
}

const queryClient = createQueryClient()

export function QueryProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

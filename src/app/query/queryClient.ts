import { onlineManager, QueryClient } from "@tanstack/react-query"
import { isOnline, subscribeOnline } from "@/shared/lib"

// Failed queries reload by themselves once our own connectivity check says the network is back
onlineManager.setEventListener((setOnline) => subscribeOnline(() => setOnline(isOnline())))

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

export const queryClient = createQueryClient()

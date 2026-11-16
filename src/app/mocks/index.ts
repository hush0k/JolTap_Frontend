import { startMockWorker } from "@/shared/api"
import { env } from "@/shared/config"

// Starts the service worker before the first render, only when VITE_USE_MOCKS=true.
// Handlers are imported dynamically so msw stays out of the production entry chunk.
export async function enableMocking(): Promise<void> {
  if (!env.useMocks) return
  const { handlers } = await import("./handlers")
  await startMockWorker(handlers)
}

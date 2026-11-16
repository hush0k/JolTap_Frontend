import { startMockWorker } from "@/shared/api"
import { env } from "@/shared/config"
import { handlers } from "./handlers"

// Starts the service worker before the first render, only when VITE_USE_MOCKS=true.
export async function enableMocking(): Promise<void> {
  if (!env.useMocks) return
  await startMockWorker(handlers)
}

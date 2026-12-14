import type { RequestHandler } from "msw"
import { setMockSession } from "./mockSession"

// Lazy import keeps msw out of the production bundle unless mocks are enabled.
export async function startMockWorker(handlers: RequestHandler[]): Promise<void> {
  const { worker } = await import("./browser")
  worker.use(...handlers)
  // No real login in mock mode: act as the first mock user
  setMockSession("u1")
  await worker.start({ onUnhandledFrame: "bypass" })
}

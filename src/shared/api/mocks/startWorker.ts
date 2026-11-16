import type { RequestHandler } from "msw"

// Lazy import keeps msw out of the production bundle unless mocks are enabled.
export async function startMockWorker(handlers: RequestHandler[]): Promise<void> {
  const { worker } = await import("./browser")
  worker.use(...handlers)
  await worker.start({ onUnhandledFrame: "bypass" })
}

import { setupWorker } from "msw/browser"

// Starts with no handlers: the app layer registers them via worker.use(...)
// (see src/app/mocks/handlers.ts).
export const worker = setupWorker()

import { setupServer } from "msw/node"

// Node server for Vitest. Tests add their own handlers via server.use(...).
export const server = setupServer()

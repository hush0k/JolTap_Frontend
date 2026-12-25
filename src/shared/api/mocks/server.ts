import { http, HttpResponse } from "msw"
import { setupServer } from "msw/node"

// Node server for Vitest. Tests add their own handlers via server.use(...).
// The one default handler answers the connectivity check: a failed API request in a test is not "offline".
export const server = setupServer(http.head("/", () => new HttpResponse()))

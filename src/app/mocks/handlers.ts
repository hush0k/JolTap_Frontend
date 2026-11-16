import type { RequestHandler } from "msw"

// Single registry of MSW handlers. Extension point: when a slice gets mocks,
// export its handlers from the slice public API and spread them here.
export const handlers: RequestHandler[] = []

export const routeKeys = {
  all: ['route'] as const,
  feed: () => [...routeKeys.all, 'feed'] as const,
}

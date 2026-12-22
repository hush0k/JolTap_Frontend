export const routeKeys = {
  all: ['route'] as const,
  budget: (routeId: string, language: string) => [...routeKeys.all, 'budget', routeId, language] as const,
  byUser: (userId: string) => [...routeKeys.all, 'user', userId] as const,
  detail: (routeId: string) => [...routeKeys.all, 'detail', routeId] as const,
  feed: () => [...routeKeys.all, 'feed'] as const,
}

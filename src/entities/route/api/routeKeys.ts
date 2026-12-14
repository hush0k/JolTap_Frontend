export const routeKeys = {
  all: ['route'] as const,
  budget: (routeId: string, language: string) => [...routeKeys.all, 'budget', routeId, language] as const,
  feed: () => [...routeKeys.all, 'feed'] as const,
}

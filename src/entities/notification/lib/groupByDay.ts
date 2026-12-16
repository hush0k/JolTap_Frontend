export type DayBucket = 'today' | 'yesterday' | 'week' | 'earlier'

const DAY = 86_400_000

// Buckets by calendar day of the local time zone
export function bucketOf(iso: string, now: Date = new Date()): DayBucket {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const time = new Date(iso).getTime()
  if (time >= startOfToday) return 'today'
  if (time >= startOfToday - DAY) return 'yesterday'
  if (time >= startOfToday - 6 * DAY) return 'week'
  return 'earlier'
}

// Keeps the order of `items` (newest first) and drops empty buckets
export function groupByDay<T extends { createdAt: string }>(items: T[], now: Date = new Date()) {
  const order: DayBucket[] = ['today', 'yesterday', 'week', 'earlier']
  const map = new Map<DayBucket, T[]>()
  for (const item of items) {
    const bucket = bucketOf(item.createdAt, now)
    map.set(bucket, [...(map.get(bucket) ?? []), item])
  }
  return order.flatMap((bucket) => (map.has(bucket) ? [{ bucket, items: map.get(bucket) as T[] }] : []))
}

import type { UserBriefDto } from '@/shared/api'

// TripResponseDto from OpenAPI (GET /api/companion/trips)
export type TripStatus = 'OPEN' | 'CLOSED'

export type TripResponse = {
  id: string
  user: UserBriefDto
  originLat: number
  originLng: number
  originName: string | null
  destination: string
  startDate: string
  durationDays: number
  endDate: string
  description: string | null
  status: TripStatus
  requestedByMe: boolean
  distanceKm: number | null
  createdAt: string
}

// What the UI works with: flat, with a ready display name
export type TripDto = {
  id: string
  author: { id: string; name: string; avatarUrl: string | null }
  originName: string | null
  destination: string
  startDate: string
  endDate: string
  durationDays: number
  description: string | null
  status: TripStatus
  requestedByMe: boolean
  createdAt: string
}

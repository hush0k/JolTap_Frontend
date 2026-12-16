import type { UserBriefDto } from '@/shared/api'

export const TRANSPORT_TYPES = [
  'PERSONAL_CAR', 'CARPOOL', 'CAR_RENTAL', 'PLANE', 'TRAIN', 'INTERCITY_BUS',
  'MOTORCYCLE', 'BICYCLE', 'BOAT', 'FERRY', 'WALKING', 'OTHER',
] as const
export type TransportType = (typeof TRANSPORT_TYPES)[number]

export type TripStatus = 'OPEN' | 'CLOSED'
export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED'

// TripResponseDto from OpenAPI (GET /api/companion/trips)
export type TripResponse = {
  id: string
  user: UserBriefDto
  originLat: number
  originLng: number
  originName: string | null
  destination: string
  startDate: string
  endDate: string
  durationDays: number
  peopleCount: number
  acceptedCount: number
  transportType: TransportType
  description: string | null
  status: TripStatus
  requestedByMe: boolean
  myRequestStatus: RequestStatus | null
  distanceKm: number | null
  createdAt: string
}

type Person = { id: string; name: string; avatarUrl: string | null }

// What the UI works with: flat, with a ready display name
export type TripDto = {
  id: string
  author: Person
  originName: string | null
  destination: string
  startDate: string
  endDate: string
  durationDays: number
  peopleCount: number
  acceptedCount: number
  transportType: TransportType
  description: string | null
  status: TripStatus
  requestedByMe: boolean
  myRequestStatus: RequestStatus | null
  createdAt: string
}

// JoinRequestResponseDto from OpenAPI
export type JoinRequestResponse = {
  id: string
  tripId: string
  tripDestination: string
  requester: UserBriefDto
  contact: string
  message: string | null
  seen: boolean
  status: RequestStatus
  createdAt: string
  decidedAt: string | null
}

export type JoinRequestDto = {
  id: string
  tripId: string
  destination: string
  requester: Person
  contact: string
  message: string | null
  seen: boolean
  status: RequestStatus
  createdAt: string
}

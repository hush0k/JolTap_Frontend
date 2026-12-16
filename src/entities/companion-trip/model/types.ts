import type { UserBriefDto } from '@/shared/api'

export const TRANSPORT_TYPES = [
  'PERSONAL_CAR', 'CARPOOL', 'CAR_RENTAL', 'PLANE', 'TRAIN', 'INTERCITY_BUS',
  'MOTORCYCLE', 'BICYCLE', 'BOAT', 'FERRY', 'WALKING', 'OTHER',
] as const
export type TransportType = (typeof TRANSPORT_TYPES)[number]

export const TRIP_TAGS = [
  'HIKING', 'MOUNTAINS', 'SEA', 'LAKE', 'CITY', 'CAMPING', 'SKIING', 'ROAD_TRIP',
  'CULTURE', 'FOOD', 'ADVENTURE', 'RELAX', 'BUDGET',
] as const
export type TripTag = (typeof TRIP_TAGS)[number]
export type JoinPolicy = 'ALL' | 'FRIENDS' | 'FOLLOWERS'
export type PlanStep = { order: number; title: string }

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
  transportType: TransportType | null
  transportTypes: TransportType[] | null
  description: string | null
  status: TripStatus
  requestedByMe: boolean
  myRequestStatus: RequestStatus | null
  distanceKm: number | null
  createdAt: string
  countryId: string | null
  budgetPerPerson: number | null
  tags: TripTag[] | null
  acceptedMembers: UserBriefDto[] | null
  mutualFriendsCount: number | null
  joinPolicy: JoinPolicy | null
  routeId: string | null
  plan: PlanStep[] | null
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
  transportTypes: TransportType[]
  description: string | null
  status: TripStatus
  requestedByMe: boolean
  myRequestStatus: RequestStatus | null
  createdAt: string
  countryId: string | null
  budgetPerPerson: number | null
  tags: TripTag[]
  acceptedMembers: Person[]
  mutualFriendsCount: number
  joinPolicy: JoinPolicy
  plan: PlanStep[]
}

// JoinRequestResponseDto from OpenAPI
export type JoinRequestResponse = {
  id: string
  tripId: string
  tripDestination: string
  tripStartDate: string | null
  tripEndDate: string | null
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
  startDate: string | null
  endDate: string | null
  requester: Person
  contact: string
  message: string | null
  seen: boolean
  status: RequestStatus
  createdAt: string
}

export type TripSort = 'newest' | 'soonest' | 'cheapest'

export type TripFilters = {
  destination: string
  countryIds: string[]
  dateFrom: string
  dateTo: string
  budgetMin: number | null
  budgetMax: number | null
  hasFreeSeats: boolean
  minFreeSeats: number
  transportTypes: TransportType[]
  tags: TripTag[]
  mine: boolean
}

export const emptyFilters: TripFilters = {
  destination: '', countryIds: [], dateFrom: '', dateTo: '', budgetMin: null, budgetMax: null,
  hasFreeSeats: false, minFreeSeats: 0, transportTypes: [], tags: [], mine: false,
}

export type CountryFacet = { countryId: string; count: number }
export type PopularDestination = { destination: string; count: number }

import type { TripDto, TripResponse } from '../model/types'

export function toTripDto(trip: TripResponse): TripDto {
  const { user } = trip
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || user.nickname
  return {
    id: trip.id,
    author: { id: user.id, name, avatarUrl: user.avatar },
    originName: trip.originName,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    durationDays: trip.durationDays,
    description: trip.description,
    status: trip.status,
    requestedByMe: trip.requestedByMe,
    createdAt: trip.createdAt,
  }
}

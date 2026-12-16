import type { UserBriefDto } from '@/shared/api'
import type { JoinRequestDto, JoinRequestResponse, TripDto, TripResponse } from '../model/types'

function personOf(user: UserBriefDto) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || user.nickname
  return { id: user.id, name, avatarUrl: user.avatar }
}

export function toTripDto(trip: TripResponse): TripDto {
  return {
    id: trip.id,
    author: personOf(trip.user),
    originName: trip.originName,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    durationDays: trip.durationDays,
    peopleCount: trip.peopleCount,
    acceptedCount: trip.acceptedCount,
    transportTypes: trip.transportTypes?.length ? trip.transportTypes : trip.transportType ? [trip.transportType] : [],
    description: trip.description,
    status: trip.status,
    requestedByMe: trip.requestedByMe,
    myRequestStatus: trip.myRequestStatus,
    createdAt: trip.createdAt,
    countryId: trip.countryId,
    budgetPerPerson: trip.budgetPerPerson,
    tags: trip.tags ?? [],
    acceptedMembers: (trip.acceptedMembers ?? []).map(personOf),
    mutualFriendsCount: trip.mutualFriendsCount ?? 0,
    joinPolicy: trip.joinPolicy ?? 'ALL',
    plan: [...(trip.plan ?? [])].sort((a, b) => a.order - b.order),
  }
}

export function toJoinRequestDto(request: JoinRequestResponse): JoinRequestDto {
  return {
    id: request.id,
    tripId: request.tripId,
    destination: request.tripDestination,
    startDate: request.tripStartDate,
    endDate: request.tripEndDate,
    requester: personOf(request.requester),
    contact: request.contact,
    message: request.message,
    seen: request.seen,
    status: request.status,
    createdAt: request.createdAt,
  }
}

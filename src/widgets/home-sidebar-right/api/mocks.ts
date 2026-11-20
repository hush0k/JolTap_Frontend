import { http, HttpResponse } from 'msw'
import type { UserSummary } from '@/entities/user'
import type { MateSuggestionDto, PopularRouteDto, TopTravelerDto } from '../model/types'

const aigerim: UserSummary = {
  id: 'u1',
  username: 'aigerim',
  displayName: 'Айгерим Садыкова',
  avatarUrl: 'https://picsum.photos/id/64/200/200',
  rank: { level: 4, title: 'Explorer' },
}
const dan: UserSummary = { id: 'u2', username: 'nomad_dan', displayName: 'Данияр Сейтказин', avatarUrl: null, rank: { level: 1, title: 'Newcomer' } }
const tengri: UserSummary = { id: 'u3', username: 'tengri', displayName: 'Тенгри Травел', avatarUrl: null, rank: { level: 5, title: 'Legend' } }

const top: TopTravelerDto[] = [
  { user: tengri, points: 9420 },
  { user: aigerim, points: 7815 },
  { user: dan, points: 3290 },
]

const mates: MateSuggestionDto[] = [
  { user: dan, reason: '3 общих маршрута' },
  { user: tengri, reason: 'Алматы · Чарын' },
]

const popular: PopularRouteDto[] = [
  { id: 'r1', title: 'Чарынский каньон', rating: 4.9, followed: 1240 },
  { id: 'r2', title: 'Кольсайские озёра', rating: 4.8, followed: 980 },
  { id: 'r3', title: 'Медеу и Шымбулак', rating: 4.7, followed: 760 },
]

export const homeSidebarRightHandlers = [
  http.get('*/home/top-travelers', () => HttpResponse.json(top)),
  http.get('*/home/mate-suggestions', () => HttpResponse.json(mates)),
  http.get('*/home/popular-routes', () => HttpResponse.json(popular)),
]

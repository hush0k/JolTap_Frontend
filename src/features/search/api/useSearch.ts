import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useCountries } from '@/entities/location'
import { useRankScale } from '@/shared/lib/rankScale'
import { filterResults, toPerson, toRoute } from '../lib/search'
import { getSearchMe, getSearchRoutes, getSearchUsers } from './requests'

const MINUTE = 60 * 1000
const DEBOUNCE_MS = 250
const SUGGESTED_COUNT = 6

function useDebounced(value: string) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), DEBOUNCE_MS)
    return () => clearTimeout(id)
  }, [value])
  return debounced
}

const useUsers = () => {
  const scale = useRankScale()
  return useQuery({
    queryKey: ['search', 'users'],
    queryFn: getSearchUsers,
    staleTime: MINUTE,
    enabled: !scale.isPending,
    select: (users) => users.map((user) => toPerson(user, scale.data ?? [])),
  })
}

export function useSearch(query: string) {
  const { i18n } = useTranslation()
  const term = useDebounced(query.trim())
  const users = useUsers()
  const routes = useQuery({
    queryKey: ['search', 'routes'],
    queryFn: getSearchRoutes,
    staleTime: MINUTE,
    select: (items) => items.map(toRoute),
  })
  // Places are countries for now: there is no city/route-count search on the backend
  const countries = useCountries(i18n.language)

  const isPending = users.isPending || routes.isPending || countries.isPending
  const isError = users.isError && routes.isError && countries.isError
  const data = isPending
    ? undefined
    : filterResults(term, { people: users.data ?? [], routes: routes.data ?? [], places: countries.data ?? [] })
  // Results lag behind typing by the debounce, so the caller keeps showing the previous state meanwhile
  return { term, isPending, isError, data }
}

// NOT IN BACKEND YET: recommendations; for now other users, without the current one
export function useSuggestedPeople() {
  const users = useUsers()
  const me = useQuery({ queryKey: ['search', 'me'], queryFn: getSearchMe, staleTime: Infinity })
  const data = users.data && !me.isPending ? users.data.filter((u) => u.id !== me.data).slice(0, SUGGESTED_COUNT) : undefined
  return { data, isPending: users.isPending || me.isPending, isError: users.isError }
}

import type { TransportType, TripTag } from '@/entities/companion-trip'

// Form values → TripCreateDto, or the list of invalid fields. Dates are typed as dd.mm.yyyy.
export type TripFormValues = {
  destination: string
  originName: string
  origin: { lat: number; lng: number } | null
  from: string
  to: string
  peopleCount: number
  transportTypes: TransportType[]
  tags: TripTag[]
  budget: string
  countryId: string
  description: string
}

export type TripInput = {
  destination: string
  originName?: string
  originLat: number
  originLng: number
  startDate: string
  endDate: string
  peopleCount: number
  transportTypes: TransportType[]
  tags: TripTag[]
  budgetPerPerson?: number
  countryId?: string
  description?: string
}

export type TripField = 'destination' | 'origin' | 'from' | 'to' | 'transportTypes' | 'budget'

function parse(value: string): Date | null {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
  if (!match) return null
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null
}

export function buildTripInput(values: TripFormValues): { input: TripInput } | { invalid: TripField[] } {
  const start = parse(values.from)
  const end = parse(values.to)
  const invalid: TripField[] = []
  if (!values.destination.trim()) invalid.push('destination')
  if (!values.origin) invalid.push('origin')
  if (!start) invalid.push('from')
  if (!end || (start && end < start)) invalid.push('to')
  if (values.transportTypes.length === 0) invalid.push('transportTypes')
  const budget = values.budget.replace(/\s/g, '')
  if (budget && !/^\d{1,9}$/.test(budget)) invalid.push('budget')
  if (invalid.length > 0 || !start || !end || !values.origin) return { invalid }

  return {
    input: {
      destination: values.destination.trim(),
      originName: values.originName.trim() || undefined,
      originLat: values.origin.lat,
      originLng: values.origin.lng,
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
      peopleCount: values.peopleCount,
      transportTypes: values.transportTypes,
      tags: values.tags,
      budgetPerPerson: budget ? Number(budget) : undefined,
      countryId: values.countryId || undefined,
      description: values.description.trim() || undefined,
    },
  }
}

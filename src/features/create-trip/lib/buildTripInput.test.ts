import { describe, expect, it } from 'vitest'
import { buildTripInput, type TripFormValues } from './buildTripInput'

const valid: TripFormValues = {
  destination: ' Каракол ',
  originName: '',
  origin: { lat: 43.2, lng: 76.9 },
  from: '12.12.2026',
  to: '16.12.2026',
  peopleCount: 3,
  transportType: 'PERSONAL_CAR',
  description: '',
}

describe('buildTripInput', () => {
  it('converts dates to ISO and trims text', () => {
    expect(buildTripInput(valid)).toEqual({
      input: {
        destination: 'Каракол', originLat: 43.2, originLng: 76.9, startDate: '2026-12-12', endDate: '2026-12-16',
        peopleCount: 3, transportType: 'PERSONAL_CAR',
      },
    })
  })

  it('reports every invalid field, including an end date before the start', () => {
    expect(buildTripInput({ ...valid, destination: ' ', origin: null, to: '01.12.2026', transportType: null })).toEqual({
      invalid: ['destination', 'origin', 'to', 'transportType'],
    })
  })
})

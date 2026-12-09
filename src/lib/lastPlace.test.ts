import { describe, expect, it } from 'vitest'
import { parsePlace } from './lastPlace.ts'

const START = { tab: 'idag', inWorkout: false }

describe('last place', () => {
  it('returns to the stored tab or workout', () => {
    expect(parsePlace('{"tab":"kost","inWorkout":false}')).toEqual({ tab: 'kost', inWorkout: false })
    expect(parsePlace('{"tab":"traning","inWorkout":true}')).toEqual({ tab: 'traning', inWorkout: true })
  })

  it('starts at the first tab without a usable stored place', () => {
    for (const stored of [null, 'x', 'null', '{"tab":"gone"}', '{"tab":"oversikt"}']) expect(parsePlace(stored)).toEqual(START)
  })
})

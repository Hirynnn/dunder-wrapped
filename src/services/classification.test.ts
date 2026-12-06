import { describe, expect, it } from 'vitest'
import { classifyProfile } from './classification'
import type { MusicProfile } from '../types'

const makeProfile = (overrides: Partial<MusicProfile> = {}): MusicProfile => ({
  topArtists: [{ name: 'Test Artist', popularity: 70 }],
  topTracks: [{ name: 'Test Track', artist: 'Test Artist', popularity: 70 }],
  genres: ['rock'],
  artistCount: 12,
  diversity: 50,
  repetition: 50,
  averagePopularity: 70,
  recentCount: 20,
  ...overrides,
})

describe('classifyProfile', () => {
  it('returns one of the supported characters', () => {
    const result = classifyProfile(makeProfile())
    expect(result.character).toBeTruthy()
    expect(result.profile.topArtists[0].name).toBe('Test Artist')
  })

  it('personalizes comments with real top artist and track names', () => {
    const result = classifyProfile(makeProfile({
      topArtists: [{ name: 'Fleetwood Mac', popularity: 90 }],
      topTracks: [{ name: 'Dreams', artist: 'Fleetwood Mac', popularity: 88 }],
    }))
    expect(result.dataComment).toContain('Fleetwood Mac')
    expect(result.dataComment).toContain('Dreams')
  })

  it('reports high diversity and returns a stable evaluation shape', () => {
    const profile = makeProfile({ diversity: 88 })
    const result = classifyProfile(profile)
    expect(result.justification).toContain('88%')
    expect(result.conclusion.length).toBeGreaterThan(10)
  })

  it('classifies a profile when Spotify does not provide recent history', () => {
    const result = classifyProfile(makeProfile({ recentCount: null }))
    expect(result.character).toBeTruthy()
    expect(result.profile.recentCount).toBeNull()
  })

  it('does not default to Creed for a varied, mid-popularity profile', () => {
    const result = classifyProfile(makeProfile({
      diversity: 72,
      repetition: 60,
      averagePopularity: 50,
      recentCount: 50,
      artistCount: 18,
    }))
    expect(result.character).not.toBe('Creed Bratton')
  })

  it('keeps Creed reachable for a highly diverse, low-popularity profile', () => {
    const result = classifyProfile(makeProfile({
      diversity: 100,
      repetition: 45,
      averagePopularity: 0,
      recentCount: 0,
      artistCount: 20,
    }))
    expect(result.character).toBe('Creed Bratton')
  })

  it('uses broad genre affinities to influence character classification', () => {
    const profile = makeProfile({ genres: [] })
    const withoutGenres = classifyProfile(profile)
    const withAndyGenres = classifyProfile({
      ...profile,
      genres: ['show tunes', 'a cappella', 'barbershop'],
    })

    expect(withoutGenres.character).not.toBe('Andy Bernard')
    expect(withAndyGenres.character).toBe('Andy Bernard')
  })

  it('leaves classification unchanged when there are no recognized genres', () => {
    const profile = makeProfile({ genres: [] })
    const withoutGenres = classifyProfile(profile)
    const withUnknownGenres = classifyProfile({
      ...profile,
      genres: ['unmapped-style'],
    })

    expect(withUnknownGenres.character).toBe(withoutGenres.character)
  })

  it('localizes evaluation copy for every supported language', () => {
    const profile = makeProfile({
      topArtists: [{ name: 'Fleetwood Mac', popularity: 90 }],
      topTracks: [{ name: 'Dreams', artist: 'Fleetwood Mac', popularity: 88 }],
      diversity: 88,
      repetition: 70,
    })

    const en = classifyProfile(profile, 'en')
    const es = classifyProfile(profile, 'es')
    const fr = classifyProfile(profile, 'fr')
    const de = classifyProfile(profile, 'de')
    const ja = classifyProfile(profile, 'ja')

    expect(en.dataComment).toContain('Your top artist was Fleetwood Mac')
    expect(es.dataComment).toContain('Tu artista más escuchado fue Fleetwood Mac')
    expect(fr.dataComment).toContain('Votre artiste le plus écouté était Fleetwood Mac')
    expect(de.dataComment).toContain('Ihr meistgehörter Künstler war Fleetwood Mac')
    expect(ja.dataComment).toContain('最も聴かれたアーティストは Fleetwood Mac')

    for (const evaluation of [en, es, fr, de, ja]) {
      expect(evaluation.justification).toContain('88%')
      expect(evaluation.intro.length).toBeGreaterThan(5)
      expect(evaluation.humor.length).toBeGreaterThan(5)
      expect(evaluation.conclusion.length).toBeGreaterThan(5)
    }
  })
})

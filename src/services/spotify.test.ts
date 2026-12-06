import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { consumeSpotifyAccessToken, startSpotifyLogin, SpotifyAuthError } from './spotify'

describe('Spotify OAuth endpoints', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { location: { assign: vi.fn() } })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('requests a server authorization URL and redirects the current tab', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ authorizationUrl: 'https://accounts.spotify.com/authorize?state=test-state' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await startSpotifyLogin()

    expect(fetchMock).toHaveBeenCalledWith('/api/spotify/start', {
      method: 'POST',
      credentials: 'same-origin',
    })
    expect(window.location.assign).toHaveBeenCalledWith('https://accounts.spotify.com/authorize?state=test-state')
  })

  it('surfaces server configuration failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'spotify_not_configured' }),
    }))

    await expect(startSpotifyLogin()).rejects.toMatchObject({
      code: 'spotify_not_configured',
      status: 503,
      name: SpotifyAuthError.name,
    })
  })

  it('retrieves the one-time token from the server without persisting it', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ accessToken: 'test-access-token' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(consumeSpotifyAccessToken()).resolves.toBe('test-access-token')
    expect(fetchMock).toHaveBeenCalledWith('/api/spotify/token', {
      method: 'POST',
      credentials: 'same-origin',
    })
  })

  it('returns no token when there is no completed server session', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 204 }))

    await expect(consumeSpotifyAccessToken()).resolves.toBeNull()
  })
})

describe('fetchMusicProfile', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('calculates diversity from distinct artists across top tracks', async () => {
    const artistItems = Array.from({ length: 20 }, (_, index) => ({
      name: `Top Artist ${index}`,
      popularity: 70,
      genres: ['pop'],
    }))
    const trackItems = Array.from({ length: 20 }, (_, index) => ({
      name: `Track ${index}`,
      popularity: 60,
      artists: [{ name: index < 10 ? 'Artist A' : 'Artist B' }],
    }))
    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input)
      const data = url.includes('/me/top/artists')
        ? { items: artistItems }
        : url.includes('/me/top/tracks')
          ? { items: trackItems }
          : { items: [] }
      return Promise.resolve({ ok: true, json: async () => data })
    })
    vi.stubGlobal('fetch', fetchMock)
    vi.resetModules()

    const { fetchMusicProfile } = await import('./spotify')
    const profile = await fetchMusicProfile('test-token')

    expect(profile.artistCount).toBe(2)
    expect(profile.diversity).toBe(10)
  })

  it('handles artists and tracks without genres or popularity fields', async () => {
    const artistItems = [{ name: 'Artist A' }]
    const trackItems = [{ name: 'Track 1', artists: [{ name: 'Artist A' }] }]
    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input)
      const data = url.includes('/me/top/artists')
        ? { items: artistItems }
        : url.includes('/me/top/tracks')
          ? { items: trackItems }
          : { items: [] }
      return Promise.resolve({ ok: true, json: async () => data })
    })
    vi.stubGlobal('fetch', fetchMock)
    vi.resetModules()

    const { fetchMusicProfile } = await import('./spotify')
    const profile = await fetchMusicProfile('test-token')

    expect(profile.genres).toEqual([])
    expect(profile.topArtists).toEqual([{ name: 'Artist A', popularity: 0 }])
    expect(profile.topTracks).toEqual([{ name: 'Track 1', artist: 'Artist A', popularity: 0 }])
    expect(profile.averagePopularity).toBe(0)
  })
})

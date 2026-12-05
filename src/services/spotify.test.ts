import { afterEach, describe, expect, it, vi } from 'vitest'

describe('exchangeSpotifyCode', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('does not persist the access token in session storage', async () => {
    vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'test-client-id')
    const storage = {
      getItem: vi.fn().mockReturnValue('test-verifier'),
      setItem: vi.fn(),
    }
    vi.stubGlobal('sessionStorage', storage)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'test-access-token' }),
    }))
    vi.resetModules()

    const { exchangeSpotifyCode } = await import('./spotify')
    await expect(exchangeSpotifyCode('test-code')).resolves.toBe('test-access-token')

    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('preserves Spotify token exchange error codes without exposing credentials', async () => {
    vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'test-client-id')
    vi.stubGlobal('sessionStorage', {
      getItem: vi.fn().mockReturnValue('test-verifier'),
      setItem: vi.fn(),
    })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'invalid_grant', error_description: 'Authorization code expired' }),
    }))
    vi.resetModules()

    const { exchangeSpotifyCode, SpotifyAuthError } = await import('./spotify')

    await expect(exchangeSpotifyCode('test-code')).rejects.toMatchObject({
      code: 'invalid_grant',
      status: 400,
      name: SpotifyAuthError.name,
    })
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
})

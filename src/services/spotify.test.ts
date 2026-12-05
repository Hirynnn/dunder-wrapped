import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('exchangeSpotifyCode', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { location: { origin: 'http://127.0.0.1:5173' } })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('uses the state-bound verifier and does not persist the access token', async () => {
    vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'test-client-id')
    const storage = {
      getItem: vi.fn().mockReturnValue('test-verifier'),
      removeItem: vi.fn(),
    }
    const sessionStorage = { getItem: vi.fn().mockReturnValue(null), removeItem: vi.fn() }
    vi.stubGlobal('localStorage', storage)
    vi.stubGlobal('sessionStorage', sessionStorage)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'test-access-token' }),
    }))
    vi.resetModules()

    const { exchangeSpotifyCode } = await import('./spotify')
    await expect(exchangeSpotifyCode('test-code', 'test-state')).resolves.toBe('test-access-token')

    expect(storage.getItem).toHaveBeenCalledWith('spotify_verifier:test-state')
    expect(storage.removeItem).toHaveBeenCalledWith('spotify_verifier:test-state')
    expect(sessionStorage.removeItem).toHaveBeenCalledWith('spotify_verifier:test-state')
  })

  it('uses the tab session verifier when cross-tab storage is unavailable', async () => {
    vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'test-client-id')
    vi.stubGlobal('sessionStorage', {
      getItem: vi.fn().mockReturnValue('session-verifier'),
      removeItem: vi.fn(),
    })
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue(null),
      removeItem: vi.fn(),
    })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'test-access-token' }),
    }))
    vi.resetModules()

    const { exchangeSpotifyCode } = await import('./spotify')

    await expect(exchangeSpotifyCode('test-code', 'test-state')).resolves.toBe('test-access-token')
  })

  it('uses and clears the state-bound cookie verifier when browser storage is unavailable', async () => {
    vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'test-client-id')
    vi.stubGlobal('sessionStorage', {
      getItem: vi.fn().mockReturnValue(null),
      removeItem: vi.fn(),
    })
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue(null),
      removeItem: vi.fn(),
    })
    const cookie = {
      value: 'spotify_verifier%3Atest-state=test-verifier',
      get cookie() {
        return this.value
      },
      set cookie(value: string) {
        this.value = value
      },
    }
    vi.stubGlobal('document', cookie)
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'test-access-token' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    vi.resetModules()

    const { exchangeSpotifyCode } = await import('./spotify')

    await expect(exchangeSpotifyCode('test-code', 'test-state')).resolves.toBe('test-access-token')
    expect(fetchMock.mock.calls[0][1].body.get('code_verifier')).toBe('test-verifier')
    expect(cookie.cookie).toContain('Max-Age=0')
  })

  it('preserves Spotify token exchange error codes without exposing credentials', async () => {
    vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'test-client-id')
    vi.stubGlobal('sessionStorage', {
      getItem: vi.fn().mockReturnValue(null),
      removeItem: vi.fn(),
    })
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue('test-verifier'),
      removeItem: vi.fn(),
    })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'invalid_grant', error_description: 'Authorization code expired' }),
    }))
    vi.resetModules()

    const { exchangeSpotifyCode, SpotifyAuthError } = await import('./spotify')

    await expect(exchangeSpotifyCode('test-code', 'test-state')).rejects.toMatchObject({
      code: 'invalid_grant',
      status: 400,
      name: SpotifyAuthError.name,
    })
  })

  it('distinguishes a missing OAuth state from a missing stored verifier', async () => {
    vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'test-client-id')
    vi.stubGlobal('localStorage', { getItem: vi.fn().mockReturnValue(null), removeItem: vi.fn() })
    vi.stubGlobal('sessionStorage', { getItem: vi.fn().mockReturnValue(null), removeItem: vi.fn() })
    vi.resetModules()

    const { exchangeSpotifyCode } = await import('./spotify')

    await expect(exchangeSpotifyCode('test-code', null)).rejects.toThrow('missing_auth_state')
    await expect(exchangeSpotifyCode('test-code', 'test-state')).rejects.toThrow('missing_pkce_verifier')
  })
})

describe('startSpotifyLogin', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('stops before redirecting when the configured callback uses another origin', async () => {
    vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'test-client-id')
    vi.stubEnv('VITE_SPOTIFY_REDIRECT_URI', 'http://127.0.0.1:5173/callback')
    const assign = vi.fn()
    const storage = { setItem: vi.fn() }
    vi.stubGlobal('window', { location: { origin: 'http://localhost:5173', assign } })
    vi.stubGlobal('sessionStorage', storage)
    vi.stubGlobal('localStorage', storage)
    vi.resetModules()

    const { startSpotifyLogin } = await import('./spotify')

    await expect(startSpotifyLogin()).rejects.toThrow('spotify_redirect_origin_mismatch')
    expect(assign).not.toHaveBeenCalled()
    expect(storage.setItem).not.toHaveBeenCalled()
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

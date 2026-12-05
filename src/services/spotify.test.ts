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
})

import { afterEach, describe, expect, it, vi } from 'vitest'

describe('fetchLastFmProfile', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('converts public top tracks into a music profile', async () => {
    vi.stubEnv('VITE_LASTFM_API_KEY', 'test-api-key')
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        toptracks: {
          track: [
            { name: 'Track One', playcount: '20', artist: { name: 'Artist A' } },
            { name: 'Track Two', playcount: '10', artist: { name: 'Artist B' } },
          ],
        },
      }),
    })
    vi.stubGlobal('fetch', fetchMock)
    vi.resetModules()

    const { fetchLastFmProfile } = await import('./lastfm')
    const profile = await fetchLastFmProfile(' music-fan ')

    expect(profile.topTracks).toEqual([
      { name: 'Track One', artist: 'Artist A', popularity: 100 },
      { name: 'Track Two', artist: 'Artist B', popularity: 50 },
    ])
    expect(profile.topArtists.map(artist => artist.name)).toEqual(['Artist A', 'Artist B'])
    expect(profile.recentCount).toBeNull()
    const requestUrl = new URL(String(fetchMock.mock.calls[0][0]))
    expect(requestUrl.searchParams.get('user')).toBe('music-fan')
    expect(requestUrl.searchParams.get('method')).toBe('user.getTopTracks')
  })

  it('accepts a single track object in the API response', async () => {
    vi.stubEnv('VITE_LASTFM_API_KEY', 'test-api-key')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        toptracks: {
          track: { name: 'Only Track', playcount: '3', artist: { name: 'One Artist' } },
        },
      }),
    }))
    vi.resetModules()

    const { fetchLastFmProfile } = await import('./lastfm')
    const profile = await fetchLastFmProfile('music-fan')

    expect(profile.topTracks).toHaveLength(1)
    expect(profile.topArtists[0].name).toBe('One Artist')
  })

  it('rejects empty usernames before making a request', async () => {
    vi.stubEnv('VITE_LASTFM_API_KEY', 'test-api-key')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    vi.resetModules()

    const { fetchLastFmProfile } = await import('./lastfm')
    await expect(fetchLastFmProfile('   ')).rejects.toThrow('lastfm_username_required')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('requires an API key before making a request', async () => {
    vi.stubEnv('VITE_LASTFM_API_KEY', '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    vi.resetModules()

    const { fetchLastFmProfile } = await import('./lastfm')
    await expect(fetchLastFmProfile('music-fan')).rejects.toThrow('lastfm_not_configured')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('preserves Last.fm API error codes from non-success responses', async () => {
    vi.stubEnv('VITE_LASTFM_API_KEY', 'test-api-key')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 10, message: 'Invalid API key' }),
    }))
    vi.resetModules()

    const { fetchLastFmProfile } = await import('./lastfm')
    await expect(fetchLastFmProfile('music-fan')).rejects.toMatchObject({ code: 10 })
  })
})

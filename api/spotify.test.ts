import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET as spotifyCallback } from './spotify/callback'
import { POST as startSpotifyLogin } from './spotify/start'
import { POST as consumeSpotifyToken } from './spotify/token'
import { SPOTIFY_SESSION_COOKIE } from '../server/spotifyOAuth'

const origin = 'https://dunder.example'
const redirectUri = `${origin}/api/spotify/callback`

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

function configureSpotify() {
  vi.stubEnv('SPOTIFY_CLIENT_ID', 'test-client-id')
  vi.stubEnv('SPOTIFY_REDIRECT_URI', redirectUri)
}

describe('Spotify server OAuth flow', () => {
  it('creates a state-bound HttpOnly session cookie and an authorization URL', async () => {
    configureSpotify()
    const request = new Request(`${origin}/api/spotify/start`, {
      method: 'POST',
      headers: { Origin: origin },
    })

    const response = await startSpotifyLogin(request)
    const body = await response.json() as { authorizationUrl: string }
    const authorizationUrl = new URL(body.authorizationUrl)
    const cookie = response.headers.get('set-cookie') ?? ''

    expect(response.status).toBe(200)
    expect(authorizationUrl.origin).toBe('https://accounts.spotify.com')
    expect(authorizationUrl.searchParams.get('redirect_uri')).toBe(redirectUri)
    expect(authorizationUrl.searchParams.get('client_id')).toBe('test-client-id')
    expect(cookie).toContain(`${SPOTIFY_SESSION_COOKIE}=pending.`)
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Secure')
    expect(cookie).toContain('SameSite=Lax')
    expect(cookie).toContain(authorizationUrl.searchParams.get('state'))
  })

  it('rejects authorization starts from a different origin', async () => {
    configureSpotify()
    const response = await startSpotifyLogin(new Request(`${origin}/api/spotify/start`, {
      method: 'POST',
      headers: { Origin: 'https://attacker.example' },
    }))

    expect(response.status).toBe(403)
    expect(await response.json()).toMatchObject({ error: 'request_origin_invalid' })
  })

  it('exchanges the code using the matching HttpOnly PKCE session', async () => {
    configureSpotify()
    const state = 'A'.repeat(32)
    const verifier = 'B'.repeat(64)
    const fetchMock = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ access_token: 'test-access-token' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    ))
    vi.stubGlobal('fetch', fetchMock)

    const response = await spotifyCallback(new Request(
      `${redirectUri}?code=authorization-code&state=${state}`,
      { headers: { Cookie: `${SPOTIFY_SESSION_COOKIE}=${encodeURIComponent(`pending.${state}.${verifier}`)}` } },
    ))
    const location = new URL(response.headers.get('location') ?? '')
    const cookie = response.headers.get('set-cookie') ?? ''
    const requestBody = fetchMock.mock.calls[0][1].body as URLSearchParams

    expect(response.status).toBe(303)
    expect(location.origin).toBe(origin)
    expect(location.searchParams.get('spotify')).toBe('connected')
    expect(requestBody.get('code_verifier')).toBe(verifier)
    expect(requestBody.get('redirect_uri')).toBe(redirectUri)
    expect(cookie).toContain(`${SPOTIFY_SESSION_COOKIE}=token.test-access-token`)
    expect(cookie).toContain('Max-Age=60')
    expect(location.search).not.toContain('authorization-code')
  })

  it('does not exchange a code when the state does not match the session', async () => {
    configureSpotify()
    const state = 'A'.repeat(32)
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await spotifyCallback(new Request(
      `${redirectUri}?code=authorization-code&state=${state}`,
      {
        headers: {
          Cookie: `${SPOTIFY_SESSION_COOKIE}=${encodeURIComponent(`pending.${'C'.repeat(32)}.${'B'.repeat(64)}`)}`,
        },
      },
    ))

    expect(fetchMock).not.toHaveBeenCalled()
    expect(new URL(response.headers.get('location') ?? '').searchParams.get('spotify_error'))
      .toBe('auth_session_missing')
  })

  it('returns and consumes the short-lived token only for same-origin requests', async () => {
    configureSpotify()
    const request = new Request(`${origin}/api/spotify/token`, {
      method: 'POST',
      headers: {
        Origin: origin,
        Cookie: `${SPOTIFY_SESSION_COOKIE}=${encodeURIComponent('token.test-access-token')}`,
      },
    })

    const response = await consumeSpotifyToken(request)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ accessToken: 'test-access-token' })
    expect(response.headers.get('set-cookie')).toContain('Max-Age=0')
  })

  it('rejects cross-origin token requests without returning the token', async () => {
    configureSpotify()
    const response = await consumeSpotifyToken(new Request(`${origin}/api/spotify/token`, {
      method: 'POST',
      headers: {
        Origin: 'https://attacker.example',
        Cookie: `${SPOTIFY_SESSION_COOKIE}=${encodeURIComponent('token.test-access-token')}`,
      },
    }))

    expect(response.status).toBe(403)
    expect(await response.json()).toMatchObject({ error: 'request_origin_invalid' })
  })
})

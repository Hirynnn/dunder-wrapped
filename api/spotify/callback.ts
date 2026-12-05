import {
  createSessionCookie,
  getSessionCookie,
  getSpotifyOAuthConfig,
  jsonResponse,
  redirectToApp,
} from '../../server/spotifyOAuth.js'

type SpotifyTokenResponse = {
  access_token?: unknown
  error?: unknown
}

function failure(origin: string, code: string): Response {
  return redirectToApp(origin, { spotify_error: code }, createSessionCookie('', 0))
}

export async function GET(request: Request): Promise<Response> {
  const config = getSpotifyOAuthConfig()
  const requestUrl = new URL(request.url)

  if (!config) return jsonResponse({ error: 'spotify_not_configured' }, 503)
  if (
    requestUrl.origin !== config.redirectUri.origin ||
    requestUrl.pathname !== config.redirectUri.pathname
  ) {
    return jsonResponse({ error: 'spotify_redirect_uri_invalid' }, 400)
  }

  const origin = config.redirectUri.origin
  const spotifyError = requestUrl.searchParams.get('error')
  if (spotifyError) return failure(origin, 'access_denied')

  const code = requestUrl.searchParams.get('code')
  const state = requestUrl.searchParams.get('state')
  const pendingSession = getSessionCookie(request)
  if (!state || !/^[A-Za-z0-9]{32}$/.test(state)) return failure(origin, 'auth_state_missing')
  if (!code) return failure(origin, 'authorization_failed')
  if (!pendingSession) return failure(origin, 'auth_session_missing')

  const [kind, savedState, verifier, ...extra] = pendingSession.split('.')
  if (
    kind !== 'pending' ||
    savedState !== state ||
    !/^[A-Za-z0-9]{64}$/.test(verifier ?? '') ||
    extra.length > 0
  ) {
    return failure(origin, 'auth_session_missing')
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: config.redirectUri.toString(),
    client_id: config.clientId,
    code_verifier: verifier,
  })

  let response: Response
  try {
    response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
  } catch {
    return failure(origin, 'authorization_failed')
  }

  let data: SpotifyTokenResponse | null = null
  try {
    data = await response.json() as SpotifyTokenResponse
  } catch {
    return failure(origin, 'authorization_failed')
  }

  if (!response.ok) {
    const error = data?.error === 'invalid_grant' ? 'invalid_grant' : 'authorization_failed'
    return failure(origin, error)
  }

  if (typeof data?.access_token !== 'string' || !data.access_token) {
    return failure(origin, 'authorization_failed')
  }

  return redirectToApp(
    origin,
    { spotify: 'connected' },
    createSessionCookie(`token.${data.access_token}`, 60),
  )
}

import {
  createSessionCookie,
  getSessionCookie,
  getSpotifyOAuthConfig,
  isSameOriginRequest,
  jsonResponse,
} from '../../server/spotifyOAuth.js'

export async function POST(request: Request): Promise<Response> {
  const config = getSpotifyOAuthConfig()
  if (!config) return jsonResponse({ error: 'spotify_not_configured' }, 503)
  if (!isSameOriginRequest(request, config.redirectUri.origin)) {
    return jsonResponse({ error: 'request_origin_invalid' }, 403)
  }

  const session = getSessionCookie(request)
  if (!session?.startsWith('token.')) {
    return new Response(null, {
      status: 204,
      headers: {
        'Cache-Control': 'no-store',
        'Set-Cookie': createSessionCookie('', 0),
      },
    })
  }

  const accessToken = session.slice('token.'.length)
  if (!accessToken) return jsonResponse({ error: 'spotify_session_missing' }, 401)

  return jsonResponse(
    { accessToken },
    200,
    { 'Set-Cookie': createSessionCookie('', 0) },
  )
}

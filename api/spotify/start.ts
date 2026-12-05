import {
  createCodeChallenge,
  createSessionCookie,
  getSpotifyOAuthConfig,
  isSameOriginRequest,
  jsonResponse,
  randomString,
} from '../../server/spotifyOAuth.js'

export async function POST(request: Request): Promise<Response> {
  const config = getSpotifyOAuthConfig()
  if (!config) return jsonResponse({ error: 'spotify_not_configured' }, 503)
  if (!isSameOriginRequest(request, config.redirectUri.origin)) {
    return jsonResponse({ error: 'request_origin_invalid' }, 403)
  }

  const state = randomString(32)
  const verifier = randomString(64)
  const challenge = await createCodeChallenge(verifier)
  const authorizationUrl = new URL('https://accounts.spotify.com/authorize')
  authorizationUrl.search = new URLSearchParams({
    response_type: 'code',
    client_id: config.clientId,
    scope: 'user-top-read user-read-recently-played',
    redirect_uri: config.redirectUri.toString(),
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
  }).toString()

  return jsonResponse(
    { authorizationUrl: authorizationUrl.toString() },
    200,
    { 'Set-Cookie': createSessionCookie(`pending.${state}.${verifier}`, 600) },
  )
}

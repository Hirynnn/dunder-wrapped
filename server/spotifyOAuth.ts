declare const process: {
  env: {
    SPOTIFY_CLIENT_ID?: string
    SPOTIFY_REDIRECT_URI?: string
  }
}

export const SPOTIFY_SESSION_COOKIE = '__Host-spotify_session'

export type SpotifyOAuthConfig = {
  clientId: string
  redirectUri: URL
}

export function getSpotifyOAuthConfig(): SpotifyOAuthConfig | null {
  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim()
  const redirectUriValue = process.env.SPOTIFY_REDIRECT_URI?.trim()
  if (!clientId || !redirectUriValue) return null

  let redirectUri: URL
  try {
    redirectUri = new URL(redirectUriValue)
  } catch {
    return null
  }

  const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(redirectUri.hostname)
  if (
    (redirectUri.protocol !== 'https:' && !(isLoopback && redirectUri.protocol === 'http:')) ||
    redirectUri.username ||
    redirectUri.password ||
    redirectUri.search ||
    redirectUri.hash ||
    redirectUri.pathname !== '/api/spotify/callback'
  ) {
    return null
  }

  return { clientId, redirectUri }
}

export function randomString(length: number): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''

  while (result.length < length) {
    const remaining = length - result.length
    const values = crypto.getRandomValues(new Uint8Array(remaining * 2))
    for (const value of values) {
      if (value >= 248) continue
      result += alphabet[value % alphabet.length]
      if (result.length === length) break
    }
  }

  return result
}

export async function createCodeChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

export function getSessionCookie(request: Request): string | null {
  const cookieHeader = request.headers.get('cookie')
  if (!cookieHeader) return null

  const prefix = `${SPOTIFY_SESSION_COOKIE}=`
  const cookie = cookieHeader.split(';').map(value => value.trim()).find(value => value.startsWith(prefix))
  if (!cookie) return null

  try {
    return decodeURIComponent(cookie.slice(prefix.length))
  } catch {
    return null
  }
}

export function createSessionCookie(value: string, maxAge: number): string {
  return `${SPOTIFY_SESSION_COOKIE}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Lax`
}

export function isSameOriginRequest(request: Request, origin: string): boolean {
  return request.headers.get('origin') === origin
}

export function jsonResponse(body: unknown, status = 200, headers?: HeadersInit): Response {
  const responseHeaders = new Headers(headers)
  responseHeaders.set('Cache-Control', 'no-store')
  responseHeaders.set('Content-Type', 'application/json; charset=utf-8')
  return new Response(JSON.stringify(body), { status, headers: responseHeaders })
}

export function redirectToApp(origin: string, query: Record<string, string>, cookie: string): Response {
  const url = new URL('/', origin)
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value)

  return new Response(null, {
    status: 303,
    headers: {
      'Cache-Control': 'no-store',
      Location: url.toString(),
      'Set-Cookie': cookie,
    },
  })
}

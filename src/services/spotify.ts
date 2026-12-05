import type { MusicProfile } from '../types'
import { calculateArtistDiversity } from './musicMetrics'

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID as string | undefined
const REDIRECT_URI = import.meta.env.VITE_SPOTIFY_REDIRECT_URI || `${window.location.origin}/callback`
const VERIFIER_STORAGE_PREFIX = 'spotify_verifier:'
const VERIFIER_COOKIE_MAX_AGE = 600

export class SpotifyApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly path: string,
  ) {
    super(message)
    this.name = 'SpotifyApiError'
  }
}

export class SpotifyAuthError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
  ) {
    super('Spotify authorization failed')
    this.name = 'SpotifyAuthError'
  }
}

function randomString(length = 64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const values = crypto.getRandomValues(new Uint8Array(length))
  return Array.from(values, value => chars[value % chars.length]).join('')
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function validateSpotifyRedirectOrigin() {
  let redirectOrigin: string
  try {
    redirectOrigin = new URL(REDIRECT_URI).origin
  } catch {
    throw new Error('invalid_spotify_redirect_uri')
  }
  if (redirectOrigin !== window.location.origin) {
    throw new Error('spotify_redirect_origin_mismatch')
  }
}

function getVerifierCookie(key: string) {
  if (typeof document === 'undefined') return null
  const cookiePrefix = `${encodeURIComponent(key)}=`
  const cookie = document.cookie.split(';').map(value => value.trim()).find(value => value.startsWith(cookiePrefix))
  return cookie ? cookie.slice(cookiePrefix.length) || null : null
}

function setVerifierCookie(key: string, verifier: string) {
  if (typeof document === 'undefined') return
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${encodeURIComponent(key)}=${verifier}; Max-Age=${VERIFIER_COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`
}

function clearVerifierCookie(key: string) {
  if (typeof document === 'undefined') return
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${encodeURIComponent(key)}=; Max-Age=0; Path=/; SameSite=Lax${secure}`
}

export async function startSpotifyLogin() {
  if (!CLIENT_ID) {
    throw new Error('missing_client_id')
  }
  validateSpotifyRedirectOrigin()
  const verifier = randomString()
  const state = randomString(32)
  const challenge = await sha256(verifier)
  const verifierKey = `${VERIFIER_STORAGE_PREFIX}${state}`
  sessionStorage.setItem(verifierKey, verifier)
  localStorage.setItem(verifierKey, verifier)
  setVerifierCookie(verifierKey, verifier)
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    scope: 'user-top-read user-read-recently-played',
    redirect_uri: REDIRECT_URI,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
  })
  window.location.assign(`https://accounts.spotify.com/authorize?${params}`)
}

export function clearSpotifyLogin(state: string | null) {
  if (!state) return
  const verifierKey = `${VERIFIER_STORAGE_PREFIX}${state}`
  sessionStorage.removeItem(verifierKey)
  localStorage.removeItem(verifierKey)
  clearVerifierCookie(verifierKey)
}

export async function exchangeSpotifyCode(code: string, state: string | null) {
  if (!CLIENT_ID) throw new Error('missing_client_id')
  if (!state) throw new Error('missing_auth_state')
  validateSpotifyRedirectOrigin()

  const verifierKey = `${VERIFIER_STORAGE_PREFIX}${state}`
  const verifier = sessionStorage.getItem(verifierKey) || localStorage.getItem(verifierKey) || getVerifierCookie(verifierKey)
  if (!verifier) throw new Error('missing_pkce_verifier')
  sessionStorage.removeItem(verifierKey)
  localStorage.removeItem(verifierKey)
  clearVerifierCookie(verifierKey)

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: REDIRECT_URI,
    client_id: CLIENT_ID,
    code_verifier: verifier,
  })
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  const data = await response.json() as { access_token?: unknown; error?: unknown }
  if (!response.ok) {
    const code = typeof data.error === 'string' ? data.error : 'spotify_auth_failed'
    throw new SpotifyAuthError(code, response.status)
  }
  if (typeof data.access_token !== 'string') {
    throw new SpotifyAuthError('invalid_token_response', response.status)
  }
  return data.access_token
}

async function spotifyGet<T>(token: string, path: string): Promise<T> {
  const response = await fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: { message?: string } } | null
    throw new SpotifyApiError(body?.error?.message || 'Spotify API request failed', response.status, path)
  }
  return response.json()
}

export async function fetchMusicProfile(token: string): Promise<MusicProfile> {
  const [artists, tracks] = await Promise.all([
    spotifyGet<{ items: Array<{ name: string; popularity: number; genres: string[] }> }>(token, '/me/top/artists?limit=20&time_range=medium_term'),
    spotifyGet<{ items: Array<{ name: string; popularity: number; artists: Array<{ name: string }> }> }>(token, '/me/top/tracks?limit=20&time_range=medium_term'),
  ])
  let recentCount: number | null = null
  try {
    const recent = await spotifyGet<{ items: unknown[] }>(token, '/me/player/recently-played?limit=50')
    recentCount = recent.items.length
  } catch (error) {
    if (!(error instanceof SpotifyApiError) || ![403, 404].includes(error.status)) throw error
  }

  const genres = [...new Set(artists.items.flatMap(artist => artist.genres))]
  const topArtists = artists.items.slice(0, 5).map(artist => ({ name: artist.name, popularity: artist.popularity }))
  const topTracks = tracks.items.slice(0, 5).map(track => ({
    name: track.name,
    artist: track.artists.map(artist => artist.name).join(', '),
    popularity: track.popularity,
  }))
  if (!topArtists.length || !topTracks.length) throw new Error('insufficient_spotify_data')

  const averagePopularity = topTracks.reduce((sum, track) => sum + (track.popularity || 0), 0) / topTracks.length
  const { artistCount, diversity } = calculateArtistDiversity(
    tracks.items.map(track => track.artists[0]?.name || ''),
  )
  const repetition = Math.max(0, 100 - diversity * 0.55)

  return {
    topArtists,
    topTracks,
    genres,
    artistCount,
    diversity: Math.round(diversity),
    repetition: Math.round(repetition),
    averagePopularity: Math.round(averagePopularity),
    recentCount,
  }
}

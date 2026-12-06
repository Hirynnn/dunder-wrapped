import type { MusicProfile } from '../types'
import { calculateArtistDiversity } from './musicMetrics'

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

export async function startSpotifyLogin() {
  const response = await fetch('/api/spotify/start', {
    method: 'POST',
    credentials: 'same-origin',
  })
  const data = await response.json().catch(() => null) as { authorizationUrl?: unknown; error?: unknown } | null
  if (!response.ok) {
    const code = typeof data?.error === 'string' ? data.error : 'spotify_auth_failed'
    throw new SpotifyAuthError(code, response.status)
  }
  if (typeof data?.authorizationUrl !== 'string') {
    throw new SpotifyAuthError('invalid_start_response', response.status)
  }
  window.location.assign(data.authorizationUrl)
}

export async function consumeSpotifyAccessToken(): Promise<string | null> {
  const response = await fetch('/api/spotify/token', {
    method: 'POST',
    credentials: 'same-origin',
  })
  if (response.status === 204) return null

  const data = await response.json().catch(() => null) as { accessToken?: unknown; error?: unknown } | null
  if (!response.ok) {
    const code = typeof data?.error === 'string' ? data.error : 'spotify_auth_failed'
    throw new SpotifyAuthError(code, response.status)
  }
  if (typeof data?.accessToken !== 'string') {
    throw new SpotifyAuthError('invalid_token_response', response.status)
  }
  return data.accessToken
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

  const genres = [...new Set(artists.items.flatMap(artist => Array.isArray(artist.genres) ? artist.genres.filter((genre): genre is string => typeof genre === 'string' && Boolean(genre)) : []))]
  const topArtists = artists.items.slice(0, 5).map(artist => ({ name: artist.name, popularity: artist.popularity ?? 0 }))
  const topTracks = tracks.items.slice(0, 5).map(track => ({
    name: track.name,
    artist: Array.isArray(track.artists) ? track.artists.map(artist => artist.name).join(', ') : '',
    popularity: track.popularity ?? 0,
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

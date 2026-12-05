import type { MusicProfile } from '../types'
import { calculateArtistDiversity } from './musicMetrics'

const API_KEY = import.meta.env.VITE_LASTFM_API_KEY as string | undefined
const API_URL = 'https://ws.audioscrobbler.com/2.0/'

type LastFmTrack = {
  name?: unknown
  playcount?: unknown
  artist?: { name?: unknown } | string
}

type LastFmResponse = {
  error?: number
  message?: string
  toptracks?: { track?: LastFmTrack | LastFmTrack[] }
}

export class LastFmApiError extends Error {
  constructor(
    message: string,
    readonly code?: number,
  ) {
    super(message)
    this.name = 'LastFmApiError'
  }
}

function asArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

function getPlaycount(value: unknown) {
  const playcount = Number(value)
  return Number.isFinite(playcount) && playcount > 0 ? playcount : 0
}

export async function fetchLastFmProfile(username: string): Promise<MusicProfile> {
  const normalizedUsername = username.trim()
  if (!normalizedUsername) throw new Error('lastfm_username_required')
  if (!API_KEY) throw new Error('lastfm_not_configured')

  const params = new URLSearchParams({
    method: 'user.getTopTracks',
    user: normalizedUsername,
    period: '12month',
    limit: '50',
    api_key: API_KEY,
    format: 'json',
  })
  const response = await fetch(`${API_URL}?${params}`)
  const data = await response.json() as LastFmResponse

  if (data.error !== undefined) throw new LastFmApiError(data.message || 'Last.fm API error', data.error)
  if (!response.ok) throw new Error('lastfm_request_failed')

  const rawTracks = asArray(data.toptracks?.track)
    .map(track => {
      const artist = typeof track.artist === 'string' ? track.artist : track.artist?.name
      return {
        name: typeof track.name === 'string' ? track.name.trim() : '',
        artist: typeof artist === 'string' ? artist.trim() : '',
        playcount: getPlaycount(track.playcount),
      }
    })
    .filter(track => track.name && track.artist)

  if (!rawTracks.length) throw new LastFmApiError('No public listening data found', 6)

  const maxTrackPlaycount = Math.max(...rawTracks.map(track => track.playcount), 1)
  const topTracks = rawTracks.slice(0, 20).map(track => ({
    name: track.name,
    artist: track.artist,
    popularity: Math.round(track.playcount / maxTrackPlaycount * 100),
  }))

  const artists = new Map<string, { name: string; playcount: number }>()
  for (const track of rawTracks) {
    const key = track.artist.toLocaleLowerCase()
    const artist = artists.get(key)
    if (artist) artist.playcount += track.playcount
    else artists.set(key, { name: track.artist, playcount: track.playcount })
  }

  const sortedArtists = [...artists.values()].sort((a, b) => b.playcount - a.playcount)
  const maxArtistPlaycount = Math.max(...sortedArtists.map(artist => artist.playcount), 1)
  const topArtists = sortedArtists.slice(0, 5).map(artist => ({
    name: artist.name,
    popularity: Math.round(artist.playcount / maxArtistPlaycount * 100),
  }))
  const averagePopularity = topTracks.reduce((sum, track) => sum + (track.popularity || 0), 0) / topTracks.length
  const { artistCount, diversity } = calculateArtistDiversity(topTracks.map(track => track.artist))

  return {
    topArtists,
    topTracks,
    genres: [],
    artistCount,
    diversity,
    repetition: Math.max(0, 100 - diversity * 0.55),
    averagePopularity: Math.round(averagePopularity),
    recentCount: null,
  }
}

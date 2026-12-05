import { unzipSync } from 'fflate'
import type { MusicProfile } from '../types'
import { calculateArtistDiversity } from './musicMetrics'

const MAX_IMPORT_SIZE = 100 * 1024 * 1024
const HISTORY_FILE_NAME = /(?:streaming.?history|endsong)[^/]*\.json$/i

type ExportFile = Pick<File, 'name' | 'size' | 'text' | 'arrayBuffer'>

type SpotifyHistoryRow = {
  artistName?: unknown
  trackName?: unknown
  msPlayed?: unknown
  endTime?: unknown
  master_metadata_album_artist_name?: unknown
  master_metadata_track_name?: unknown
  ms_played?: unknown
  ts?: unknown
}

type PlayedTrack = {
  artist: string
  name: string
  playedAt: number | null
}

function getString(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function readPlayedTrack(value: unknown): PlayedTrack | null {
  if (!value || typeof value !== 'object') return null

  const row = value as SpotifyHistoryRow
  const artist = getString(row.master_metadata_album_artist_name) || getString(row.artistName)
  const name = getString(row.master_metadata_track_name) || getString(row.trackName)
  if (!artist || !name) return null

  const duration = Number(row.ms_played ?? row.msPlayed)
  if (Number.isFinite(duration) && duration <= 0) return null

  const timestamp = row.ts ?? row.endTime
  const playedAt = typeof timestamp === 'string' || typeof timestamp === 'number'
    ? new Date(timestamp).getTime()
    : Number.NaN

  return { artist, name, playedAt: Number.isFinite(playedAt) ? playedAt : null }
}

function createMusicProfile(rows: unknown): MusicProfile {
  if (!Array.isArray(rows)) throw new Error('spotify_export_invalid_json')

  const plays = rows.map(readPlayedTrack).filter((play): play is PlayedTrack => play !== null)
  if (!plays.length) throw new Error('spotify_export_no_history')

  const tracks = new Map<string, { name: string; artist: string; plays: number }>()
  const artists = new Map<string, { name: string; plays: number }>()

  for (const play of plays) {
    const artistKey = play.artist.toLocaleLowerCase()
    const trackKey = `${artistKey}\u0000${play.name.toLocaleLowerCase()}`
    const track = tracks.get(trackKey)
    if (track) track.plays += 1
    else tracks.set(trackKey, { name: play.name, artist: play.artist, plays: 1 })

    const artist = artists.get(artistKey)
    if (artist) artist.plays += 1
    else artists.set(artistKey, { name: play.artist, plays: 1 })
  }

  const sortedTracks = [...tracks.values()].sort((a, b) => b.plays - a.plays)
  const sortedArtists = [...artists.values()].sort((a, b) => b.plays - a.plays)
  const maxTrackPlays = sortedTracks[0].plays
  const maxArtistPlays = sortedArtists[0].plays
  const topTracks = sortedTracks.slice(0, 20).map(track => ({
    name: track.name,
    artist: track.artist,
    popularity: Math.round(track.plays / maxTrackPlays * 100),
  }))
  const topArtists = sortedArtists.slice(0, 5).map(artist => ({
    name: artist.name,
    popularity: Math.round(artist.plays / maxArtistPlays * 100),
  }))
  const averagePopularity = topTracks
    .slice(0, 5)
    .reduce((sum, track) => sum + (track.popularity || 0), 0) / Math.min(topTracks.length, 5)
  const { artistCount, diversity } = calculateArtistDiversity(topTracks.map(track => track.artist))
  const recentPlays = plays.filter(play => play.playedAt !== null).length

  return {
    topArtists,
    topTracks,
    genres: [],
    artistCount,
    diversity,
    repetition: Math.max(0, 100 - diversity * 0.55),
    averagePopularity: Math.round(averagePopularity),
    recentCount: recentPlays ? Math.min(recentPlays, 50) : null,
  }
}

function parseHistoryJson(content: string) {
  try {
    return createMusicProfile(JSON.parse(content))
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('spotify_export_invalid_json')
    throw error
  }
}

export async function parseSpotifyExportFile(file: ExportFile): Promise<MusicProfile> {
  if (file.size > MAX_IMPORT_SIZE) throw new Error('spotify_export_too_large')

  const extension = file.name.split('.').pop()?.toLowerCase()
  if (extension !== 'json' && extension !== 'zip') throw new Error('spotify_export_unsupported_file')

  if (extension === 'json') {
    try {
      return parseHistoryJson(await file.text())
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('spotify_export_')) throw error
      throw new Error('spotify_export_read_failed')
    }
  }

  let archive: Record<string, Uint8Array>
  let extractedSize = 0
  let exceededSizeLimit = false
  try {
    archive = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: entry => {
        if (!HISTORY_FILE_NAME.test(entry.name)) return false
        if (extractedSize + entry.originalSize > MAX_IMPORT_SIZE) {
          exceededSizeLimit = true
          return false
        }
        extractedSize += entry.originalSize
        return true
      },
    })
  } catch {
    throw new Error('spotify_export_invalid_archive')
  }

  if (exceededSizeLimit) throw new Error('spotify_export_too_large')

  const historyFiles = Object.entries(archive)
  if (!historyFiles.length) throw new Error('spotify_export_no_history')

  const rows: unknown[] = []
  for (const [, contents] of historyFiles) {
    let data: unknown
    try {
      data = JSON.parse(new TextDecoder().decode(contents))
    } catch {
      throw new Error('spotify_export_invalid_json')
    }
    if (!Array.isArray(data)) throw new Error('spotify_export_invalid_json')
    for (const row of data) rows.push(row)
  }

  return createMusicProfile(rows)
}

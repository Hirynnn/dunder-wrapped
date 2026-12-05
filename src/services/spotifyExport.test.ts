import { strToU8, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { parseSpotifyExportFile } from './spotifyExport'

function makeFile(name: string, value: string | Uint8Array): Pick<File, 'name' | 'size' | 'text' | 'arrayBuffer'> {
  const bytes = typeof value === 'string' ? strToU8(value) : value
  return {
    name,
    size: bytes.byteLength,
    text: async () => new TextDecoder().decode(bytes),
    arrayBuffer: async () => bytes.slice().buffer,
  }
}

const legacyPlay = {
  artistName: 'Fleetwood Mac',
  trackName: 'Dreams',
  msPlayed: 180000,
  endTime: '2025-11-10 12:00',
}

const extendedPlay = {
  master_metadata_album_artist_name: 'Fleetwood Mac',
  master_metadata_track_name: 'Dreams',
  ms_played: 175000,
  ts: '2025-11-11T12:00:00Z',
}

describe('parseSpotifyExportFile', () => {
  it('parses legacy and extended Spotify history JSON formats', async () => {
    const file = makeFile('StreamingHistory_music_0.json', JSON.stringify([
      legacyPlay,
      extendedPlay,
      { artistName: 'The Cranberries', trackName: 'Dreams', msPlayed: 150000 },
    ]))

    const profile = await parseSpotifyExportFile(file)

    expect(profile.topTracks[0]).toMatchObject({ name: 'Dreams', artist: 'Fleetwood Mac' })
    expect(profile.topArtists[0].name).toBe('Fleetwood Mac')
    expect(profile.artistCount).toBe(2)
    expect(profile.genres).toEqual([])
  })

  it('reads all history files from a Spotify ZIP and ignores unrelated JSON files', async () => {
    const archive = zipSync({
      'MyData/Streaming_History_Audio_2024-2025_0.json': strToU8(JSON.stringify([legacyPlay])),
      'MyData/endsong_0.json': strToU8(JSON.stringify([extendedPlay])),
      'MyData/YourLibrary.json': strToU8(JSON.stringify({ tracks: [] })),
    })

    const profile = await parseSpotifyExportFile(makeFile('spotify-data.zip', archive))

    expect(profile.topTracks[0].name).toBe('Dreams')
    expect(profile.topTracks[0].popularity).toBe(100)
    expect(profile.recentCount).toBe(2)
  })

  it('reports files that do not contain playable listening history', async () => {
    const file = makeFile('StreamingHistory_music_0.json', JSON.stringify([
      { artistName: 'Artist', trackName: 'Skipped', msPlayed: 0 },
    ]))

    await expect(parseSpotifyExportFile(file)).rejects.toThrow('spotify_export_no_history')
  })

  it('does not retain sensitive metadata from Spotify history records', async () => {
    const profile = await parseSpotifyExportFile(makeFile('history.json', JSON.stringify([{
      ...legacyPlay,
      ip_addr: '198.51.100.42',
      conn_country: 'BR',
      platform: 'private-device',
    }])))
    const result = JSON.stringify(profile)

    expect(result).not.toContain('198.51.100.42')
    expect(result).not.toContain('private-device')
  })

  it('rejects unsupported file types and malformed JSON explicitly', async () => {
    await expect(parseSpotifyExportFile(makeFile('history.csv', 'artist,track')))
      .rejects.toThrow('spotify_export_unsupported_file')
    await expect(parseSpotifyExportFile(makeFile('history.json', '{')))
      .rejects.toThrow('spotify_export_invalid_json')
    await expect(parseSpotifyExportFile(makeFile('history.zip', 'not a zip')))
      .rejects.toThrow('spotify_export_invalid_archive')
  })

  it('rejects files that exceed the import size limit before reading them', async () => {
    const file = makeFile('history.json', '[]')

    await expect(parseSpotifyExportFile({ ...file, size: 100 * 1024 * 1024 + 1 }))
      .rejects.toThrow('spotify_export_too_large')
  })
})

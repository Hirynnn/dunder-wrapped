export function calculateArtistDiversity(trackArtists: string[]) {
  const normalizedArtists = trackArtists
    .map(artist => artist.trim().toLowerCase())
    .filter(Boolean)
  const artistCount = new Set(normalizedArtists).size
  const diversity = normalizedArtists.length
    ? Math.round(artistCount / normalizedArtists.length * 100)
    : 0

  return { artistCount, diversity }
}

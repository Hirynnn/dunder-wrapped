import type { MusicProfile } from '../types'

export const demoProfile: MusicProfile = {
  topArtists: [
    { name: 'Taylor Swift', popularity: 100 },
    { name: 'The Beatles', popularity: 92 },
    { name: 'Fleetwood Mac', popularity: 88 },
  ],
  topTracks: [
    { name: 'Don\'t Dream It\'s Over', artist: 'Crowded House', popularity: 74 },
    { name: 'Everlong', artist: 'Foo Fighters', popularity: 86 },
  ],
  genres: ['pop', 'soft rock', 'alternative'],
  artistCount: 42,
  diversity: 68,
  repetition: 57,
  averagePopularity: 82,
  recentCount: 18,
  isDemo: true,
}

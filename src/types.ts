export type CharacterName =
  | 'Michael Scott' | 'Dwight Schrute' | 'Jim Halpert' | 'Pam Beesly'
  | 'Angela Martin' | 'Stanley Hudson' | 'Kevin Malone' | 'Oscar Martinez'
  | 'Ryan Howard' | 'Kelly Kapoor' | 'Andy Bernard' | 'Creed Bratton'

export type MusicProfile = {
  topArtists: Array<{ name: string; popularity?: number }>
  topTracks: Array<{ name: string; artist: string; popularity?: number }>
  genres: string[]
  artistCount: number
  diversity: number
  repetition: number
  averagePopularity: number
  recentCount: number | null
  isDemo?: boolean
}

export type Evaluation = {
  character: CharacterName
  title: string
  profile: MusicProfile
  intro: string
  justification: string
  dataComment: string
  humor: string
  conclusion: string
}

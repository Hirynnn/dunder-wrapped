import type { CharacterName, Evaluation, MusicProfile } from '../types'
import { characterDetails } from '../data/phrases'
import { getLocalizedEvaluationCopy } from '../data/evaluationCopy'
import { characterGenres } from '../data/characterGenres'

const weights: Record<CharacterName, (profile: MusicProfile) => number> = {
  'Michael Scott': p => p.averagePopularity * 0.55 + p.repetition * 0.15,
  'Dwight Schrute': p => p.repetition * 0.45 + (100 - p.diversity) * 0.25,
  'Jim Halpert': p => p.diversity * 0.5 + (p.recentCount ?? 25) * 0.08,
  'Pam Beesly': p => p.diversity * 0.25 + p.repetition * 0.18 + 12,
  'Angela Martin': p => (100 - p.diversity) * 0.5 + p.repetition * 0.12,
  'Stanley Hudson': p => p.averagePopularity * 0.22 + p.repetition * 0.2 + 8,
  'Kevin Malone': p => p.averagePopularity * 0.38 + p.repetition * 0.2,
  'Oscar Martinez': p => p.diversity * 0.38 + p.artistCount * 0.6,
  'Ryan Howard': p => (p.recentCount ?? 25) * 0.2 + p.averagePopularity * 0.12 + p.diversity * 0.12,
  'Kelly Kapoor': p => p.averagePopularity * 0.42 + p.repetition * 0.14,
  'Andy Bernard': p => p.diversity * 0.25 + p.averagePopularity * 0.2 + 10,
  'Creed Bratton': p => p.diversity * 0.28 + (100 - p.averagePopularity) * 0.18 + 9,
}

function genreAffinityScore(character: CharacterName, genres: string[]) {
  const affinities = characterGenres[character]
  const matches = genres.filter(genre => {
    if (typeof genre !== 'string') return false
    const normalized = genre.toLowerCase()
    return affinities.some(affinity => normalized.includes(affinity))
  })
  return Math.min(matches.length * 4, 12)
}

export function classifyProfile(profile: MusicProfile, language = 'pt-BR'): Evaluation {
  const scores = Object.entries(weights).map(([name, score]) => ({
    name: name as CharacterName,
    score: score(profile) + genreAffinityScore(name as CharacterName, profile.genres),
  }))
  scores.sort((a, b) => b.score - a.score)
  const character = scores[0].name
  const copy = getLocalizedEvaluationCopy({ character, profile }, language)

  return {
    character,
    title: characterDetails[character].title,
    profile,
    ...copy,
  }
}

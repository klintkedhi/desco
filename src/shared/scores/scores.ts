/** Punteggi per squadra: funzioni pure. */

/** Punti per id di squadra. */
export type Scores = Record<string, number>

export interface Standing<T extends { id: string }> {
  team: T
  score: number
  /** Posizione in classifica, da 1; a pari punti stessa posizione (1, 1, 3). */
  rank: number
}

export function createScores(teams: readonly { id: string }[]): Scores {
  return Object.fromEntries(teams.map((t) => [t.id, 0]))
}

export function addPoints(scores: Scores, teamId: string, points: number): Scores {
  return { ...scores, [teamId]: (scores[teamId] ?? 0) + points }
}

/** Classifica dalla prima all'ultima; a pari punti mantiene l'ordine delle squadre. */
export function getStandings<T extends { id: string }>(teams: readonly T[], scores: Scores): Standing<T>[] {
  const sorted = teams
    .map((team, order) => ({ team, score: scores[team.id] ?? 0, order }))
    .sort((a, b) => b.score - a.score || a.order - b.order)

  // Posizione = indice del primo con lo stesso punteggio + 1: dà 1, 1, 3 in caso di pareggio
  return sorted.map((entry) => ({
    team: entry.team,
    score: entry.score,
    rank: sorted.findIndex((e) => e.score === entry.score) + 1,
  }))
}

/** Squadre al primo posto (più di una = pareggio). */
export function getWinners<T extends { id: string }>(teams: readonly T[], scores: Scores): T[] {
  return getStandings(teams, scores)
    .filter((s) => s.rank === 1)
    .map((s) => s.team)
}

/** "Vince Rossi!", "Pareggio tra Rossi e Blu!", "Pareggio tra A, B e C!". */
export function winnerMessage(winnerNames: readonly string[]): string {
  if (winnerNames.length === 0) return 'Nessun vincitore'
  if (winnerNames.length === 1) return `Vince ${winnerNames[0]}!`
  const head = winnerNames.slice(0, -1).join(', ')
  return `Pareggio tra ${head} e ${winnerNames[winnerNames.length - 1]}!`
}

/** "1 punto", "3 punti", "-1 punti" → "-1 punto". */
export function formatPoints(points: number): string {
  return `${points} ${Math.abs(points) === 1 ? 'punto' : 'punti'}`
}

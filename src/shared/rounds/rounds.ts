/**
 * Gestore dei turni a giri.
 *
 * - Le squadre si alternano a ogni turno: A, B, C, A, B, C, …
 * - In un giro ogni squadra gioca tanti turni quanti sono i componenti della
 *   squadra più grande, così tutte le squadre giocano lo stesso numero di turni.
 * - Dentro una squadra i componenti si alternano a rotazione. Nella squadra più
 *   grande ognuno gioca esattamente una volta per giro; nelle squadre più piccole
 *   qualcuno gioca due volte, e la rotazione prosegue da un giro all'altro
 *   (non riparte dal primo), così nel tempo i turni si distribuiscono in modo equo.
 *
 * I turni sono numerati da 0 (indice globale della partita).
 */

export interface Turn {
  /** Indice globale del turno, da 0. */
  index: number
  /** Giro in corso, da 1. */
  round: number
  /** Posizione del turno nel giro, da 0. */
  turnInRound: number
  /** Squadra di turno (indice nell'elenco delle squadre). */
  teamIndex: number
  /** Componente di turno (indice nella squadra). */
  playerIndex: number
  /** true se è l'ultimo turno del giro. */
  isLastOfRound: boolean
}

function assertValidSizes(teamSizes: readonly number[]): void {
  if (teamSizes.length === 0) throw new Error('Serve almeno una squadra')
  for (const size of teamSizes) {
    if (!Number.isInteger(size) || size < 1) {
      throw new Error(`Numero di componenti non valido: ${size}`)
    }
  }
}

/** Turni che ogni squadra gioca in un giro (= componenti della squadra più grande). */
export function turnsPerTeamPerRound(teamSizes: readonly number[]): number {
  assertValidSizes(teamSizes)
  return Math.max(...teamSizes)
}

/** Turni totali in un giro, sommando tutte le squadre. */
export function turnsPerRound(teamSizes: readonly number[]): number {
  return teamSizes.length * turnsPerTeamPerRound(teamSizes)
}

/** Turni totali di una partita di `rounds` giri. */
export function totalTurns(teamSizes: readonly number[], rounds: number): number {
  return turnsPerRound(teamSizes) * rounds
}

/** Descrive il turno con indice globale `index`. */
export function getTurn(teamSizes: readonly number[], index: number): Turn {
  if (!Number.isInteger(index) || index < 0) throw new Error(`Indice di turno non valido: ${index}`)
  const perRound = turnsPerRound(teamSizes)
  const teamCount = teamSizes.length
  const teamIndex = index % teamCount
  /** Quanti turni ha già giocato questa squadra prima di questo. */
  const teamTurnsPlayed = Math.floor(index / teamCount)

  return {
    index,
    round: Math.floor(index / perRound) + 1,
    turnInRound: index % perRound,
    teamIndex,
    playerIndex: teamTurnsPlayed % teamSizes[teamIndex],
    isLastOfRound: (index + 1) % perRound === 0,
  }
}

/** true se con `index` turni giocati la partita di `rounds` giri è finita. */
export function isMatchOver(teamSizes: readonly number[], index: number, rounds: number): boolean {
  return index >= totalTurns(teamSizes, rounds)
}

/** Dimensioni delle squadre, da passare alle funzioni qui sopra. */
export function teamSizesOf(teams: readonly { players: readonly unknown[] }[]): number[] {
  return teams.map((team) => team.players.length)
}

/** Squadra e componente di turno, insieme ai dati del turno. */
export function resolveTurn<T extends { players: readonly unknown[] }>(
  teams: readonly T[],
  index: number,
): { turn: Turn; team: T; player: T['players'][number] } {
  const turn = getTurn(teamSizesOf(teams), index)
  const team = teams[turn.teamIndex]
  return { turn, team, player: team.players[turn.playerIndex] }
}

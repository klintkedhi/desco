import type { GameDefinition } from './types'

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

type GameMetadata = Pick<
  GameDefinition,
  'id' | 'name' | 'minPlayers' | 'maxPlayers' | 'teamBased'
>

/**
 * Controlla che l'elenco dei giochi sia coerente.
 * Restituisce la lista dei problemi trovati (vuota se è tutto a posto).
 */
export function validateGames(games: readonly GameMetadata[]): string[] {
  const problems: string[] = []
  const seen = new Set<string>()

  for (const game of games) {
    const label = `"${game.id}"`

    if (!ID_PATTERN.test(game.id)) {
      problems.push(`${label}: l'id deve contenere solo minuscole, cifre e trattini`)
    }
    if (seen.has(game.id)) {
      problems.push(`${label}: id duplicato`)
    }
    seen.add(game.id)

    if (game.name.trim() === '') {
      problems.push(`${label}: il nome è vuoto`)
    }
    if (!Number.isInteger(game.minPlayers) || game.minPlayers < 1) {
      problems.push(`${label}: il minimo di giocatori deve essere un intero ≥ 1`)
    }
    if (!Number.isInteger(game.maxPlayers) || game.maxPlayers < game.minPlayers) {
      problems.push(`${label}: il massimo di giocatori deve essere un intero ≥ del minimo`)
    }
    if (game.teamBased && game.minPlayers < 4) {
      problems.push(`${label}: un gioco a squadre richiede almeno 4 giocatori`)
    }
  }

  return problems
}

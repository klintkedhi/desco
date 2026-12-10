import { tabooGame } from './taboo'
import type { GameDefinition } from './types'
import { validateGames } from './validate'

/**
 * Registro dei giochi di Desco.
 * Per aggiungere un gioco: crea src/games/<id>/index.ts che esporta una
 * GameDefinition (con defineGame) e aggiungila a questo elenco.
 */
const registeredGames: GameDefinition[] = [tabooGame]

const problems = validateGames(registeredGames)
if (problems.length > 0) {
  throw new Error(`Registro dei giochi non valido:\n- ${problems.join('\n- ')}`)
}

/** Tutti i giochi disponibili, nell'ordine in cui appaiono in home. */
export const games: readonly GameDefinition[] = registeredGames

/** Restituisce il gioco con l'id indicato, oppure undefined se non esiste. */
export function getGame(id: string | undefined): GameDefinition | undefined {
  if (!id) return undefined
  return games.find((game) => game.id === id)
}

/** Percorso della pagina di un gioco. */
export function gamePath(id: string): string {
  return `/giochi/${id}`
}

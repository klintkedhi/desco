/** Testo per il numero di giocatori, es. "2–8 giocatori", "Da 4 giocatori in su". */
export function formatPlayers(min: number, max: number): string {
  if (min === max) return min === 1 ? '1 giocatore' : `${min} giocatori`
  if (!Number.isFinite(max)) return `Da ${min} giocatori in su`
  return `${min}–${max} giocatori`
}

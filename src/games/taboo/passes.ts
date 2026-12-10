/**
 * Regole dei passi.
 *
 * - limit: da 0 a 10, oppure "unlimited".
 * - scope "turn": ogni turno parte con `limit` passi.
 * - scope "round": ogni squadra ha un unico pacchetto di `limit` passi per giro,
 *   condiviso tra tutti i suoi turni di quel giro; al giro successivo si riparte da `limit`.
 *
 * I passi usati in un turno si contano dal registro del turno, così "Annulla ultima"
 * e le correzioni nel riepilogo restituiscono o consumano passi senza logica a parte.
 */

export const MAX_PASS_LIMIT = 10

export type PassLimit = number | 'unlimited'
export type PassScope = 'turn' | 'round'

export interface PassRules {
  limit: PassLimit
  scope: PassScope
}

/** Pacchetti "per giro": per ogni squadra, il giro a cui si riferisce e i passi rimasti. */
export type PassBank = Readonly<Record<string, { round: number; left: number }>>

/** Riporta un limite nei valori ammessi (0–10 o illimitati). */
export function clampPassLimit(limit: unknown): PassLimit {
  if (limit === 'unlimited') return 'unlimited'
  if (typeof limit !== 'number' || Number.isNaN(limit)) return 0
  return Math.min(MAX_PASS_LIMIT, Math.max(0, Math.round(limit)))
}

/** Passi disponibili all'inizio del turno della squadra `teamId` nel giro `round`. */
export function passesAtTurnStart(rules: PassRules, bank: PassBank, teamId: string, round: number): number {
  if (rules.limit === 'unlimited') return Infinity
  if (rules.scope === 'turn') return rules.limit
  const entry = bank[teamId]
  return entry && entry.round === round ? entry.left : rules.limit
}

export function passesUsed(log: readonly { outcome: string }[]): number {
  return log.filter((entry) => entry.outcome === 'pass').length
}

/** Passi ancora disponibili nel turno, dato quanti ce n'erano all'inizio. */
export function passesLeft(available: number, log: readonly { outcome: string }[]): number {
  return Math.max(0, available - passesUsed(log))
}

export function canPass(available: number, log: readonly { outcome: string }[]): boolean {
  return passesLeft(available, log) > 0
}

/** Aggiorna il pacchetto del giro alla fine di un turno (solo con scope "round"). */
export function updatePassBank(
  rules: PassRules,
  bank: PassBank,
  teamId: string,
  round: number,
  available: number,
  log: readonly { outcome: string }[],
): PassBank {
  if (rules.scope !== 'round' || rules.limit === 'unlimited') return bank
  return { ...bank, [teamId]: { round, left: passesLeft(available, log) } }
}

/** Descrizione delle regole, es. "3 passi per turno". */
export function describePassRules(rules: PassRules): string {
  if (rules.limit === 'unlimited') return 'Passi illimitati'
  if (rules.limit === 0) return 'Nessun passo'
  const n = `${rules.limit} pass${rules.limit === 1 ? 'o' : 'i'}`
  return rules.scope === 'turn' ? `${n} per turno` : `${n} per squadra in ogni giro, condivisi tra i turni`
}

/** Testo sotto il pulsante Passo, es. "restano 2 nel giro". */
export function formatPassesLeft(left: number, scope: PassScope): string {
  if (left === Infinity) return 'illimitati'
  if (left === 0) return 'finiti'
  return `${left === 1 ? 'resta' : 'restano'} ${left}${scope === 'round' ? ' nel giro' : ''}`
}

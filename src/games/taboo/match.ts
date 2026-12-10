/** Stato di una partita di Taboo e transizioni, come funzioni pure. */
import { getTurn, isMatchOver, teamSizesOf } from '../../shared/rounds/rounds'
import { addPoints, createScores, type Scores } from '../../shared/scores/scores'
import type { Team } from '../../shared/teams/teams'
import { cardsLeft, createDeck, drawCard, putBack, type Deck, type RandomFn, type SeenAt } from './deck'
import { canPass, passesAtTurnStart, passesLeft, updatePassBank, type PassBank, type PassRules } from './passes'

export type Outcome = 'correct' | 'taboo' | 'pass'

export const OUTCOME_POINTS: Record<Outcome, number> = { correct: 1, taboo: -1, pass: 0 }

export interface TurnEntry {
  card: number
  outcome: Outcome
}

/** Perché è finito il turno: tempo scaduto, chiuso a mano, carte finite. */
export type TurnEndReason = 'time' | 'closed' | 'cards'

export interface TurnState {
  /** Carta mostrata ora (null se il mazzo è finito). */
  current: number | null
  log: TurnEntry[]
  /** Passi disponibili all'inizio del turno (Infinity = illimitati). */
  passesAvailable: number
  endReason: TurnEndReason | null
}

export interface MatchState {
  /** handoff = passa il telefono; playing = turno; summary = riepilogo; over = fine partita. */
  phase: 'handoff' | 'playing' | 'summary' | 'over'
  turnIndex: number
  scores: Scores
  deck: Deck
  passBank: PassBank
  turn: TurnState | null
}

export interface MatchConfig {
  teams: Team[]
  rounds: number
  passRules: PassRules
}

/**
 * Nuova partita. `seenAt` indica quando le carte sono uscite in partite precedenti
 * (memoria del gruppo o del dispositivo): vengono pescate solo dopo quelle nuove,
 * a partire da quelle viste più tempo fa.
 */
export function startMatch(
  config: MatchConfig,
  cardCount: number,
  random?: RandomFn,
  seenAt?: SeenAt,
): MatchState {
  return {
    phase: 'handoff',
    turnIndex: 0,
    scores: createScores(config.teams),
    deck: createDeck(cardCount, random, seenAt),
    passBank: {},
    turn: null,
  }
}

function currentTeamAndRound(config: MatchConfig, state: MatchState) {
  const turn = getTurn(teamSizesOf(config.teams), state.turnIndex)
  return { team: config.teams[turn.teamIndex], round: turn.round }
}

export function turnPoints(log: readonly TurnEntry[]): number {
  return log.reduce((sum, entry) => sum + OUTCOME_POINTS[entry.outcome], 0)
}

/** Inizia il turno: pesca la prima carta e calcola i passi disponibili. */
export function beginTurn(state: MatchState, config: MatchConfig): MatchState {
  if (state.phase !== 'handoff') return state
  const { team, round } = currentTeamAndRound(config, state)
  const { card, deck } = drawCard(state.deck)
  const turn: TurnState = {
    current: card,
    log: [],
    passesAvailable: passesAtTurnStart(config.passRules, state.passBank, team.id, round),
    endReason: card === null ? 'cards' : null,
  }
  return { ...state, phase: card === null ? 'summary' : 'playing', deck, turn }
}

/** Registra il risultato della carta mostrata e pesca la successiva. */
export function markCard(state: MatchState, outcome: Outcome): MatchState {
  const turn = state.turn
  if (state.phase !== 'playing' || !turn || turn.current === null) return state
  if (outcome === 'pass' && !canPass(turn.passesAvailable, turn.log)) return state

  const log = [...turn.log, { card: turn.current, outcome }]
  const { card, deck } = drawCard(state.deck)
  if (card === null) {
    return { ...state, phase: 'summary', deck, turn: { ...turn, log, current: null, endReason: 'cards' } }
  }
  return { ...state, deck, turn: { ...turn, log, current: card } }
}

/** Annulla l'ultimo risultato: la carta mostrata torna nel mazzo e ricompare la precedente. */
export function undoLast(state: MatchState): MatchState {
  const turn = state.turn
  if (state.phase !== 'playing' || !turn || turn.log.length === 0) return state
  const last = turn.log[turn.log.length - 1]
  const deck = turn.current === null ? state.deck : putBack(state.deck, turn.current)
  return { ...state, deck, turn: { ...turn, log: turn.log.slice(0, -1), current: last.card } }
}

/**
 * Chiude il turno. La carta mostrata in quel momento è stata vista, quindi
 * non torna nel mazzo.
 */
export function endTurn(state: MatchState, reason: TurnEndReason): MatchState {
  if (state.phase !== 'playing' || !state.turn) return state
  return { ...state, phase: 'summary', turn: { ...state.turn, endReason: reason } }
}

/** Risultato successivo quando si tocca una voce nel riepilogo: Presa → Taboo → Passo → Presa. */
export function nextOutcome(current: Outcome, passAllowed: boolean): Outcome {
  if (current === 'correct') return 'taboo'
  if (current === 'taboo') return passAllowed ? 'pass' : 'correct'
  return 'correct'
}

/** Corregge una voce del riepilogo; il Passo è proposto solo se resta un passo disponibile. */
export function correctEntry(state: MatchState, index: number): MatchState {
  const turn = state.turn
  if (state.phase !== 'summary' || !turn || !turn.log[index]) return state
  const entry = turn.log[index]
  const passAllowed = canPass(turn.passesAvailable, turn.log)
  const log = turn.log.map((e, i) => (i === index ? { ...e, outcome: nextOutcome(entry.outcome, passAllowed) } : e))
  return { ...state, turn: { ...turn, log } }
}

/** Conferma il riepilogo: assegna i punti e passa al turno successivo (o alla fine). */
export function confirmTurn(state: MatchState, config: MatchConfig): MatchState {
  const turn = state.turn
  if (state.phase !== 'summary' || !turn) return state
  const { team, round } = currentTeamAndRound(config, state)

  const scores = addPoints(state.scores, team.id, turnPoints(turn.log))
  const passBank = updatePassBank(config.passRules, state.passBank, team.id, round, turn.passesAvailable, turn.log)
  const turnIndex = state.turnIndex + 1
  const over = isMatchOver(teamSizesOf(config.teams), turnIndex, config.rounds) || cardsLeft(state.deck) === 0

  return { ...state, phase: over ? 'over' : 'handoff', turnIndex, scores, passBank, turn: null }
}

/** Termina la partita in anticipo (dalla schermata "passa il telefono"). */
export function endMatch(state: MatchState): MatchState {
  return state.phase === 'handoff' ? { ...state, phase: 'over', turn: null } : state
}

/** Passi rimasti nel turno in corso. */
export function turnPassesLeft(turn: TurnState): number {
  return passesLeft(turn.passesAvailable, turn.log)
}

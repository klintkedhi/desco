import { createDefaultTeams, parseTeams, type Team } from '../../shared/teams/teams'
import { clampPassLimit, type PassLimit, type PassRules, type PassScope } from './passes'

export const TURN_SECONDS_OPTIONS = [45, 60, 90, 120] as const
export const MIN_ROUNDS = 1
export const MAX_ROUNDS = 5

export interface TabooConfig {
  teams: Team[]
  rounds: number
  turnSeconds: number
  passLimit: PassLimit
  passScope: PassScope
}

export function defaultTabooConfig(): TabooConfig {
  return { teams: createDefaultTeams(), rounds: 2, turnSeconds: 60, passLimit: 3, passScope: 'turn' }
}

export function passRulesOf(config: TabooConfig): PassRules {
  return { limit: config.passLimit, scope: config.passScope }
}

/** Ricostruisce le impostazioni salvate; undefined se non sono valide. */
export function parseTabooConfig(raw: unknown): TabooConfig | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  const r = raw as Record<string, unknown>
  const teams = parseTeams(r.teams)
  if (!teams || typeof r.rounds !== 'number' || typeof r.turnSeconds !== 'number') return undefined
  const defaults = defaultTabooConfig()
  return {
    teams,
    rounds: Math.min(MAX_ROUNDS, Math.max(MIN_ROUNDS, Math.round(r.rounds))),
    turnSeconds: (TURN_SECONDS_OPTIONS as readonly number[]).includes(r.turnSeconds)
      ? r.turnSeconds
      : defaults.turnSeconds,
    passLimit: r.passLimit === undefined ? defaults.passLimit : clampPassLimit(r.passLimit),
    passScope: r.passScope === 'round' ? 'round' : 'turn',
  }
}

import { useState } from 'react'
import { turnsPerTeamPerRound, teamSizesOf } from '../../shared/rounds/rounds'
import { isSoundEnabled, setSoundEnabled, unlockAudio } from '../../shared/sound/sounds'
import { MemoryPanel } from '../../shared/memory/MemoryPanel'
import { useUsedItems } from '../../shared/memory/useUsedItems'
import { useGameSettings } from '../../shared/storage/useGameSettings'
import { normalizeTeams, validateTeams } from '../../shared/teams/teams'
import { TeamsEditor } from '../../shared/teams/TeamsEditor'
import { Segmented } from '../../shared/ui/Segmented'
import { Stepper } from '../../shared/ui/Stepper'
import type { GameSetupProps } from '../types'
import { CARDS } from './cards'
import {
  defaultTabooConfig,
  MAX_ROUNDS,
  MIN_ROUNDS,
  parseTabooConfig,
  passRulesOf,
  TURN_SECONDS_OPTIONS,
  type TabooConfig,
} from './config'
import { TABOO_CATALOG, TABOO_GAME_ID } from './memory'
import { clampPassLimit, describePassRules, MAX_PASS_LIMIT, type PassScope } from './passes'
import './taboo.css'

const PASS_OPTIONS = [
  { value: '0', label: 'Nessuno' },
  ...Array.from({ length: MAX_PASS_LIMIT }, (_, i) => ({ value: String(i + 1), label: String(i + 1) })),
  { value: 'unlimited', label: 'Illimitati' },
]

const SCOPE_OPTIONS = [
  { value: 'turn', label: 'Per turno' },
  { value: 'round', label: 'Per giro' },
] as const satisfies readonly { value: PassScope; label: string }[]

function formatSeconds(s: number): string {
  return s % 60 === 0 ? `${s / 60} minut${s === 60 ? 'o' : 'i'}` : `${s} secondi`
}

export function TabooSetup({ onStart }: GameSetupProps<TabooConfig>) {
  const [config, setConfig] = useGameSettings('taboo', defaultTabooConfig, parseTabooConfig)
  const [sounds, setSounds] = useState(isSoundEnabled)
  const memory = useUsedItems(TABOO_GAME_ID)
  const problems = validateTeams(config.teams)
  const update = (patch: Partial<TabooConfig>) => setConfig((c) => ({ ...c, ...patch }))

  const perTeam = turnsPerTeamPerRound(teamSizesOf(config.teams))
  const passesMatter = config.passLimit !== 0 && config.passLimit !== 'unlimited'

  return (
    <div className="stack">
      <p className="muted">Fai indovinare la parola alla tua squadra, senza dire quelle proibite.</p>

      <MemoryPanel catalog={TABOO_CATALOG} memory={memory} noun="carte" singular="carta" />

      <TeamsEditor teams={config.teams} onChange={(teams) => update({ teams })} />

      <div className="card stack">
        <h2 className="taboo-setup__title">Regole della partita</h2>

        <label className="taboo-setup__field">
          <span className="field-label">Tempo per turno</span>
          <select
            className="input"
            value={config.turnSeconds}
            onChange={(e) => update({ turnSeconds: Number(e.target.value) })}
          >
            {TURN_SECONDS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {formatSeconds(s)}
              </option>
            ))}
          </select>
        </label>

        <Stepper
          label="Giri"
          value={config.rounds}
          min={MIN_ROUNDS}
          max={MAX_ROUNDS}
          onChange={(rounds) => update({ rounds })}
        />

        <label className="taboo-setup__field">
          <span className="field-label">Passi</span>
          <select
            className="input"
            value={String(config.passLimit)}
            onChange={(e) =>
              update({ passLimit: clampPassLimit(e.target.value === 'unlimited' ? 'unlimited' : Number(e.target.value)) })
            }
          >
            {PASS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <Segmented
          label="Passi validi"
          value={config.passScope}
          options={SCOPE_OPTIONS}
          onChange={(passScope) => update({ passScope })}
          disabled={!passesMatter}
        />

        <Segmented
          label="Suoni"
          value={sounds ? 'on' : 'off'}
          options={[
            { value: 'on', label: 'Attivi' },
            { value: 'off', label: 'Spenti' },
          ]}
          onChange={(v) => {
            setSoundEnabled(v === 'on')
            setSounds(v === 'on')
          }}
        />

        <p className="muted taboo-setup__info">
          Ogni squadra gioca {perTeam} turn{perTeam === 1 ? 'o' : 'i'} per giro, {perTeam * config.rounds} in tutto.{' '}
          {describePassRules(passRulesOf(config))}. {CARDS.length} carte nel mazzo: nella stessa partita nessuna
          carta si ripete.
        </p>
      </div>

      {problems.length > 0 && (
        <ul className="problems" aria-live="polite">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="btn btn--primary btn--block"
        disabled={problems.length > 0}
        onClick={() => {
          unlockAudio()
          onStart({ ...config, teams: normalizeTeams(config.teams) })
        }}
      >
        Inizia la partita
      </button>

      <details className="card taboo-rules">
        <summary>Come si gioca</summary>
        <ul>
          <li>
            Chi descrive fa indovinare la parola alla sua squadra senza dire le 5 parole proibite, né parti o
            derivati della parola.
          </li>
          <li>Niente gesti, suoni o rime. Parola indovinata: +1.</li>
          <li>
            Gli avversari guardano lo schermo: se sentono una parola proibita, premono <b>Taboo</b>: −1.
          </li>
          <li>Passo: carta saltata, nessun punto.</li>
          <li>
            In un giro tutti i componenti descrivono una volta, a rotazione. Se una squadra è più piccola, qualcuno
            descrive due volte.
          </li>
        </ul>
      </details>
    </div>
  )
}

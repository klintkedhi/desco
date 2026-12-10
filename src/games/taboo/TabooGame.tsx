import { useMemo, useState } from 'react'
import { PassPhone } from '../../shared/handoff/PassPhone'
import { useUsedItems, type UsedItems } from '../../shared/memory/useUsedItems'
import { resolveTurn, teamSizesOf, turnsPerTeamPerRound } from '../../shared/rounds/rounds'
import { GameOver } from '../../shared/scores/GameOver'
import { Scoreboard } from '../../shared/scores/Scoreboard'
import { teamColor } from '../../shared/teams/teams'
import type { GameProps } from '../types'
import { CARDS } from './cards'
import { passRulesOf, type TabooConfig } from './config'
import {
  beginTurn,
  confirmTurn,
  correctEntry,
  endMatch,
  endTurn,
  markCard,
  startMatch,
  undoLast,
  type MatchConfig,
} from './match'
import { cardKey, freshCardsLeft, LOW_FRESH_CARDS, TABOO_GAME_ID } from './memory'
import { passesAtTurnStart } from './passes'
import { TabooTurn } from './TabooTurn'
import { TurnSummary } from './TurnSummary'
import './taboo.css'

export function TabooGame(props: GameProps<TabooConfig>) {
  const memory = useUsedItems(TABOO_GAME_ID)

  // La partita parte solo quando si sa quali carte sono già uscite.
  if (memory.loading) {
    return <p className="muted taboo-loading">Carico la memoria delle carte…</p>
  }
  return <TabooMatch {...props} memory={memory} />
}

function newMatch(matchConfig: MatchConfig, used: ReadonlyMap<string, number>) {
  return startMatch(matchConfig, CARDS.length, undefined, (i) => used.get(cardKey(i)))
}

function TabooMatch({ config, onRestart, onExit, memory }: GameProps<TabooConfig> & { memory: UsedItems }) {
  const matchConfig = useMemo<MatchConfig>(
    () => ({ teams: config.teams, rounds: config.rounds, passRules: passRulesOf(config) }),
    [config],
  )
  const [state, setState] = useState(() => newMatch(matchConfig, memory.used))
  // Carte già uscite prima di questa partita: per segnalarle quando ricompaiono.
  const [usedBefore, setUsedBefore] = useState<ReadonlySet<string>>(() => new Set(memory.used.keys()))
  const { teams } = config

  if (state.phase === 'over') {
    return (
      <GameOver
        teams={teams}
        scores={state.scores}
        playAgainLabel="Rivincita"
        onPlayAgain={() => {
          setUsedBefore(new Set(memory.used.keys()))
          setState(newMatch(matchConfig, memory.used))
        }}
        onNewGame={onRestart}
        onExit={onExit}
      />
    )
  }

  const { turn, team, player } = resolveTurn(teams, state.turnIndex)
  const color = teamColor(turn.teamIndex)
  const perTeam = turnsPerTeamPerRound(teamSizesOf(teams))
  const teamTurnInRound = Math.floor(turn.turnInRound / teams.length) + 1

  if (state.phase === 'handoff') {
    const passes = passesAtTurnStart(matchConfig.passRules, state.passBank, team.id, turn.round)
    const fresh = freshCardsLeft(state.deck.cards, memory.used)
    return (
      <>
        <PassPhone
          playerName={player.name}
          teamName={`Descrive per ${team.name}`}
          color={color}
          caption={`Giro ${turn.round} di ${config.rounds} · Turno ${teamTurnInRound} di ${perTeam} di ${team.name}`}
          readyLabel="Via! ▶"
          onReady={() => setState((s) => beginTurn(s, matchConfig))}
        >
          {fresh === 0 ? (
            <p className="notice" role="status">
              Le carte nuove sono finite: da ora tornano le carte già uscite, a partire da quelle viste più tempo fa.
            </p>
          ) : (
            fresh < LOW_FRESH_CARDS && (
              <p className="notice" role="status">
                Restano solo {fresh} carte mai uscite.
              </p>
            )
          )}
          {memory.error && <p className="taboo-memory-error">{memory.error}</p>}
          <p className="muted">
            {passesText(passes, config.passScope)}
            <br />
            Gli avversari controllano le parole proibite.
          </p>
          <Scoreboard teams={teams} scores={state.scores} currentTeamId={team.id} />
        </PassPhone>
        <QuitButton onQuit={() => setState(endMatch)} />
      </>
    )
  }

  if (!state.turn) return null

  if (state.phase === 'playing') {
    const current = state.turn.current
    return (
      <TabooTurn
        key={state.turnIndex}
        turn={state.turn}
        seconds={config.turnSeconds}
        teamName={team.name}
        playerName={player.name}
        color={color}
        passScope={config.passScope}
        alreadySeen={current !== null && usedBefore.has(cardKey(current))}
        onCardShown={(card) => memory.add(cardKey(card))}
        onMark={(outcome) => setState((s) => markCard(s, outcome))}
        onUndo={() => setState(undoLast)}
        onEnd={(reason) => setState((s) => endTurn(s, reason))}
      />
    )
  }

  return (
    <TurnSummary
      turn={state.turn}
      teams={teams}
      team={team}
      scores={state.scores}
      onCorrect={(index) => setState((s) => correctEntry(s, index))}
      onNext={() => setState((s) => confirmTurn(s, matchConfig))}
    />
  )
}

function passesText(passes: number, scope: TabooConfig['passScope']): string {
  if (passes === Infinity) return 'Passi illimitati.'
  if (scope === 'round') return `Passi rimasti in questo giro: ${passes}.`
  return passes === 0 ? 'Nessun passo.' : `Passi per questo turno: ${passes}.`
}

/** "Termina partita" con conferma a doppio tocco, per evitare tocchi accidentali. */
function QuitButton({ onQuit }: { onQuit: () => void }) {
  const [armed, setArmed] = useState(false)
  return (
    <button
      type="button"
      className="btn btn--ghost btn--block"
      onClick={() => (armed ? onQuit() : setArmed(true))}
      onBlur={() => setArmed(false)}
    >
      {armed ? 'Tocca di nuovo per terminare' : 'Termina partita'}
    </button>
  )
}

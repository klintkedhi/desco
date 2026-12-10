import { Scoreboard } from '../../shared/scores/Scoreboard'
import { addPoints, type Scores } from '../../shared/scores/scores'
import type { Team } from '../../shared/teams/teams'
import { CARDS } from './cards'
import { turnPoints, type Outcome, type TurnEndReason, type TurnState } from './match'

const TITLES: Record<TurnEndReason, string> = {
  time: 'Tempo scaduto!',
  closed: 'Turno chiuso',
  cards: 'Carte finite!',
}

const OUTCOME_LABELS: Record<Outcome, string> = { correct: 'Presa', taboo: 'Taboo', pass: 'Passo' }

interface TurnSummaryProps {
  turn: TurnState
  teams: Team[]
  team: Team
  scores: Scores
  onCorrect: (index: number) => void
  onNext: () => void
}

/** Riepilogo del turno: si tocca un risultato per correggerlo prima di assegnare i punti. */
export function TurnSummary({ turn, teams, team, scores, onCorrect, onNext }: TurnSummaryProps) {
  const points = turnPoints(turn.log)
  const projected = addPoints(scores, team.id, points)

  return (
    <div className="stack">
      <section className="card taboo-summary" aria-labelledby="taboo-summary-title">
        <h2 id="taboo-summary-title">{TITLES[turn.endReason ?? 'closed']}</h2>
        <p className="taboo-summary__total">
          {team.name}: {points >= 0 ? '+' : ''}
          {points} {Math.abs(points) === 1 ? 'punto' : 'punti'} in questo turno
        </p>

        {turn.log.length === 0 ? (
          <p className="muted">Nessuna carta giocata.</p>
        ) : (
          <>
            <ul className="taboo-summary__list">
              {turn.log.map((entry, index) => (
                <li key={`${entry.card}-${index}`}>
                  <span>{CARDS[entry.card].w}</span>
                  <button
                    type="button"
                    className={`taboo-pill taboo-pill--${entry.outcome}`}
                    onClick={() => onCorrect(index)}
                    aria-label={`${CARDS[entry.card].w}: ${OUTCOME_LABELS[entry.outcome]}. Tocca per cambiare.`}
                  >
                    {OUTCOME_LABELS[entry.outcome]}
                  </button>
                </li>
              ))}
            </ul>
            <p className="muted taboo-summary__hint">Tocca un risultato per correggerlo.</p>
          </>
        )}

        {turn.endReason === 'cards' && (
          <p className="taboo-summary__warning">Le carte del mazzo sono finite: la partita termina qui.</p>
        )}
      </section>

      <Scoreboard teams={teams} scores={projected} currentTeamId={team.id} />

      <button type="button" className="btn btn--primary btn--block" onClick={onNext}>
        Avanti
      </button>
    </div>
  )
}

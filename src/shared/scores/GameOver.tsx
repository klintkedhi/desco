import type { Team } from '../teams/teams'
import { Scoreboard } from './Scoreboard'
import { getWinners, winnerMessage, type Scores } from './scores'
import './GameOver.css'

interface GameOverProps {
  teams: Team[]
  scores: Scores
  onPlayAgain: () => void
  onExit: () => void
  playAgainLabel?: string
  /** Se presente, mostra "Nuova partita" (es. per tornare alle impostazioni). */
  onNewGame?: () => void
}

/** Schermata di fine partita: vincitore (o pareggio) e classifica finale. */
export function GameOver({
  teams,
  scores,
  onPlayAgain,
  onExit,
  playAgainLabel = 'Rigioca',
  onNewGame,
}: GameOverProps) {
  const winners = getWinners(teams, scores)
  const isTie = winners.length > 1

  return (
    <section className="game-over" aria-labelledby="game-over-title">
      <p className="game-over__emoji" aria-hidden="true">
        {isTie ? '🤝' : '🏆'}
      </p>
      <p className="muted">Partita finita</p>
      <h2 id="game-over-title" className="game-over__title">
        {winnerMessage(winners.map((w) => w.name))}
      </h2>

      <Scoreboard teams={teams} scores={scores} />

      <div className="game-over__actions">
        <button type="button" className="btn btn--primary btn--block" onClick={onPlayAgain}>
          {playAgainLabel}
        </button>
        {onNewGame && (
          <button type="button" className="btn btn--ghost btn--block" onClick={onNewGame}>
            Nuova partita
          </button>
        )}
        <button type="button" className="btn btn--ghost btn--block" onClick={onExit}>
          Torna ai giochi
        </button>
      </div>
    </section>
  )
}

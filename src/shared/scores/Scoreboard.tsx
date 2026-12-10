import { teamColor, type Team } from '../teams/teams'
import { formatPoints, getStandings, type Scores } from './scores'
import './Scoreboard.css'

interface ScoreboardProps {
  teams: Team[]
  scores: Scores
  /** Evidenzia la squadra di turno. */
  currentTeamId?: string
}

/** Tabellone dei punteggi, ordinato dalla prima all'ultima squadra. */
export function Scoreboard({ teams, scores, currentTeamId }: ScoreboardProps) {
  const standings = getStandings(teams, scores)

  return (
    <ol className="scoreboard" aria-label="Punteggi">
      {standings.map(({ team, score, rank }) => {
        const color = teamColor(teams.indexOf(team))
        return (
          <li
            key={team.id}
            className={`scoreboard__row${team.id === currentTeamId ? ' scoreboard__row--current' : ''}`}
            style={{ borderLeftColor: color }}
          >
            <span className="scoreboard__rank" aria-label={`${rank}º posto`}>
              {rank}
            </span>
            <span className="scoreboard__name">{team.name}</span>
            <span className="scoreboard__score" aria-label={formatPoints(score)}>
              {score}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

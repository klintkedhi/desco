import {
  addPlayer,
  addTeam,
  MAX_TEAM_SIZE,
  MAX_TEAMS,
  MIN_TEAM_SIZE,
  MIN_TEAMS,
  removePlayer,
  removeTeam,
  renamePlayer,
  renameTeam,
  teamColor,
  type Team,
} from './teams'
import './TeamsEditor.css'

interface TeamsEditorProps {
  teams: Team[]
  onChange: (teams: Team[]) => void
}

/** Editor delle squadre: nomi delle squadre e dei componenti. */
export function TeamsEditor({ teams, onChange }: TeamsEditorProps) {
  return (
    <div className="teams-editor">
      {teams.map((team, teamIndex) => (
        <fieldset key={team.id} className="team-box" style={{ borderTopColor: teamColor(teamIndex) }}>
          <legend className="visually-hidden">Squadra {teamIndex + 1}</legend>

          <div className="team-box__head">
            <input
              className="input input--team"
              value={team.name}
              onChange={(e) => onChange(renameTeam(teams, team.id, e.target.value))}
              aria-label={`Nome della squadra ${teamIndex + 1}`}
              placeholder={`Squadra ${teamIndex + 1}`}
              maxLength={24}
            />
            {teams.length > MIN_TEAMS && (
              <button
                type="button"
                className="btn btn--ghost btn--icon"
                onClick={() => onChange(removeTeam(teams, team.id))}
                aria-label={`Elimina ${team.name || `la squadra ${teamIndex + 1}`}`}
              >
                🗑
              </button>
            )}
          </div>

          <ol className="team-box__players">
            {team.players.map((player, playerIndex) => (
              <li key={player.id} className="team-box__player">
                <input
                  className="input"
                  value={player.name}
                  onChange={(e) => onChange(renamePlayer(teams, team.id, player.id, e.target.value))}
                  aria-label={`Componente ${playerIndex + 1} di ${team.name || `squadra ${teamIndex + 1}`}`}
                  placeholder={`Componente ${playerIndex + 1}`}
                  maxLength={20}
                  autoComplete="off"
                  enterKeyHint="next"
                />
                {team.players.length > MIN_TEAM_SIZE && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon"
                    onClick={() => onChange(removePlayer(teams, team.id, player.id))}
                    aria-label={`Togli ${player.name || `il componente ${playerIndex + 1}`}`}
                  >
                    ×
                  </button>
                )}
              </li>
            ))}
          </ol>

          {team.players.length < MAX_TEAM_SIZE && (
            <button type="button" className="btn btn--ghost" onClick={() => onChange(addPlayer(teams, team.id))}>
              + Aggiungi componente
            </button>
          )}
        </fieldset>
      ))}

      {teams.length < MAX_TEAMS && (
        <button type="button" className="btn btn--ghost btn--block" onClick={() => onChange(addTeam(teams))}>
          + Aggiungi squadra
        </button>
      )}
    </div>
  )
}

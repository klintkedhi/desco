/** Configurazione delle squadre: tipi e funzioni pure per crearle, modificarle e validarle. */

export interface Player {
  id: string
  name: string
}

export interface Team {
  id: string
  name: string
  players: Player[]
}

export const MIN_TEAMS = 2
/** Limite pratico per lo schermo del telefono; alzalo se serve. */
export const MAX_TEAMS = 6
export const MIN_TEAM_SIZE = 2
export const MAX_TEAM_SIZE = 10

/** Colori delle squadre, nell'ordine in cui vengono assegnati. */
export const TEAM_COLORS = ['#d0502f', '#2f6fd0', '#3a8a46', '#c08a10', '#8a4fc9', '#1d969c'] as const

export function teamColor(index: number): string {
  return TEAM_COLORS[index % TEAM_COLORS.length]
}

let idCounter = 0

/** Id univoco locale (non usa crypto.randomUUID, assente fuori da HTTPS/localhost). */
export function createId(prefix: string): string {
  idCounter += 1
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function createPlayer(name = ''): Player {
  return { id: createId('g'), name }
}

/** Nuova squadra con il numero minimo di componenti (senza nome). */
export function createTeam(index: number): Team {
  return {
    id: createId('s'),
    name: `Squadra ${index + 1}`,
    players: Array.from({ length: MIN_TEAM_SIZE }, () => createPlayer()),
  }
}

export function createDefaultTeams(): Team[] {
  return Array.from({ length: MIN_TEAMS }, (_, i) => createTeam(i))
}

function updateTeam(teams: Team[], teamId: string, update: (team: Team) => Team): Team[] {
  return teams.map((team) => (team.id === teamId ? update(team) : team))
}

export function addTeam(teams: Team[]): Team[] {
  if (teams.length >= MAX_TEAMS) return teams
  return [...teams, createTeam(teams.length)]
}

export function removeTeam(teams: Team[], teamId: string): Team[] {
  if (teams.length <= MIN_TEAMS) return teams
  return teams.filter((team) => team.id !== teamId)
}

export function renameTeam(teams: Team[], teamId: string, name: string): Team[] {
  return updateTeam(teams, teamId, (team) => ({ ...team, name }))
}

export function addPlayer(teams: Team[], teamId: string): Team[] {
  return updateTeam(teams, teamId, (team) =>
    team.players.length >= MAX_TEAM_SIZE ? team : { ...team, players: [...team.players, createPlayer()] },
  )
}

export function removePlayer(teams: Team[], teamId: string, playerId: string): Team[] {
  return updateTeam(teams, teamId, (team) =>
    team.players.length <= MIN_TEAM_SIZE
      ? team
      : { ...team, players: team.players.filter((p) => p.id !== playerId) },
  )
}

export function renamePlayer(teams: Team[], teamId: string, playerId: string, name: string): Team[] {
  return updateTeam(teams, teamId, (team) => ({
    ...team,
    players: team.players.map((p) => (p.id === playerId ? { ...p, name } : p)),
  }))
}

/** Toglie gli spazi superflui da nomi di squadre e giocatori. */
export function normalizeTeams(teams: Team[]): Team[] {
  const clean = (s: string) => s.trim().replace(/\s+/g, ' ')
  return teams.map((team) => ({
    ...team,
    name: clean(team.name),
    players: team.players.map((p) => ({ ...p, name: clean(p.name) })),
  }))
}

const key = (s: string) => s.trim().toLocaleLowerCase('it')

/** Restituisce i problemi della configurazione (vuoto se si può iniziare). */
export function validateTeams(teams: Team[]): string[] {
  const problems: string[] = []

  if (teams.length < MIN_TEAMS) problems.push(`Servono almeno ${MIN_TEAMS} squadre.`)
  if (teams.length > MAX_TEAMS) problems.push(`Al massimo ${MAX_TEAMS} squadre.`)

  const teamNames = new Set<string>()
  const playerNames = new Set<string>()
  let missingPlayerName = false

  teams.forEach((team, i) => {
    const label = team.name.trim() || `La squadra ${i + 1}`
    if (team.name.trim() === '') problems.push(`La squadra ${i + 1} non ha un nome.`)
    else if (teamNames.has(key(team.name))) problems.push(`Ci sono due squadre chiamate "${team.name.trim()}".`)
    teamNames.add(key(team.name))

    if (team.players.length < MIN_TEAM_SIZE) problems.push(`${label} deve avere almeno ${MIN_TEAM_SIZE} componenti.`)
    if (team.players.length > MAX_TEAM_SIZE) problems.push(`${label} può avere al massimo ${MAX_TEAM_SIZE} componenti.`)

    for (const player of team.players) {
      if (player.name.trim() === '') {
        missingPlayerName = true
        continue
      }
      if (playerNames.has(key(player.name))) {
        problems.push(`Il nome "${player.name.trim()}" è usato due volte.`)
      }
      playerNames.add(key(player.name))
    }
  })

  if (missingPlayerName) problems.push('Ogni componente deve avere un nome.')

  return problems
}

/** Ricostruisce le squadre da dati salvati; undefined se il formato non è valido. */
export function parseTeams(raw: unknown): Team[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const teams: Team[] = []
  for (const t of raw) {
    if (typeof t !== 'object' || t === null) return undefined
    const { id, name, players } = t as Record<string, unknown>
    if (typeof id !== 'string' || typeof name !== 'string' || !Array.isArray(players)) return undefined
    const parsedPlayers: Player[] = []
    for (const p of players) {
      if (typeof p !== 'object' || p === null) return undefined
      const { id: pid, name: pname } = p as Record<string, unknown>
      if (typeof pid !== 'string' || typeof pname !== 'string') return undefined
      parsedPlayers.push({ id: pid, name: pname })
    }
    teams.push({ id, name, players: parsedPlayers })
  }
  return teams
}

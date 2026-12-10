import { lazy } from 'react'
import { MAX_TEAM_SIZE, MAX_TEAMS, MIN_TEAM_SIZE, MIN_TEAMS } from '../../shared/teams/teams'
import { defineGame } from '../types'
import type { TabooConfig } from './config'

// Componenti caricati solo quando si apre il gioco (con le carte): la home resta leggera.
const TabooSetup = lazy(() => import('./TabooSetup').then((m) => ({ default: m.TabooSetup })))
const TabooGame = lazy(() => import('./TabooGame').then((m) => ({ default: m.TabooGame })))

export const tabooGame = defineGame<TabooConfig>({
  id: 'taboo',
  name: 'Taboo',
  description: 'Fai indovinare la parola alla tua squadra, senza dire quelle proibite.',
  minPlayers: MIN_TEAMS * MIN_TEAM_SIZE,
  maxPlayers: MAX_TEAMS * MAX_TEAM_SIZE,
  teamBased: true,
  icon: '🤐',
  color: '#d93a25',
  Setup: TabooSetup,
  Game: TabooGame,
})

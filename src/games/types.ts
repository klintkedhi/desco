import type { ComponentType } from 'react'

/** Props ricevute dal componente di configurazione di un gioco. */
export interface GameSetupProps<Config> {
  /** Da chiamare quando la configurazione è pronta: avvia la partita. */
  onStart: (config: Config) => void
}

/** Props ricevute dal componente che gestisce la partita vera e propria. */
export interface GameProps<Config> {
  /** La configurazione scelta nella schermata di setup. */
  config: Config
  /** Torna alla schermata di setup (es. "Nuova partita"). */
  onRestart: () => void
  /** Esce dal gioco e torna alla home. */
  onExit: () => void
}

/**
 * Descrizione di un gioco di Desco. Ogni gioco in src/games/<id>/ esporta
 * una GameDefinition e la aggiunge al registro (src/games/registry.ts).
 */
export interface GameDefinition<Config = unknown> {
  /** Identificativo usato nell'URL: /giochi/<id>. Solo minuscole, cifre e trattini. */
  id: string
  /** Nome mostrato all'utente. */
  name: string
  /** Descrizione breve (una frase) mostrata nella card della home. */
  description: string
  /** Numero minimo di giocatori. */
  minPlayers: number
  /** Numero massimo di giocatori. */
  maxPlayers: number
  /** true se si gioca a squadre. */
  teamBased: boolean
  /** Icona del gioco (un'emoji). */
  icon: string
  /** Colore d'accento del gioco, in un formato CSS valido (es. "#7b5cd6"). */
  color: string
  /** Schermata di configurazione della partita. */
  Setup: ComponentType<GameSetupProps<Config>>
  /** Schermata della partita. */
  Game: ComponentType<GameProps<Config>>
}

/**
 * Aiuta a definire un gioco mantenendo il tipo della sua configurazione
 * coerente tra Setup e Game, e lo rende inseribile nel registro.
 */
export function defineGame<Config>(definition: GameDefinition<Config>): GameDefinition {
  return definition as unknown as GameDefinition
}

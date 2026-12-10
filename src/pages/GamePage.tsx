import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getGame } from '../games/registry'
import type { GameDefinition } from '../games/types'
import { accentStyle } from '../shared/theme/theme'
import { AccountButton } from '../shared/account/AccountButton'
import { ThemeToggle } from '../shared/theme/ThemeToggle'
import { NotFound } from './NotFound'
import './GamePage.css'

export function GamePage() {
  const { id } = useParams()
  const game = getGame(id)

  if (!game) return <NotFound />

  // key: se si passa da un gioco all'altro, lo stato riparte da zero.
  return <GameScreen key={game.id} game={game} />
}

type Phase = { kind: 'setup' } | { kind: 'playing'; config: unknown }

function GameScreen({ game }: { game: GameDefinition }) {
  const navigate = useNavigate()
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' })
  const { Setup, Game } = game

  return (
    <main className="page" style={accentStyle(game.color)}>
      <header className="topbar">
        <Link to="/" className="btn btn--ghost">
          ← Giochi
        </Link>
        <div className="topbar__actions">
          <AccountButton />
          <ThemeToggle />
        </div>
      </header>

      <h1 className="game-page__title">
        <span aria-hidden="true">{game.icon}</span> {game.name}
      </h1>

      {phase.kind === 'setup' ? (
        <Setup onStart={(config) => setPhase({ kind: 'playing', config })} />
      ) : (
        <Game
          config={phase.config}
          onRestart={() => setPhase({ kind: 'setup' })}
          onExit={() => navigate('/')}
        />
      )}
    </main>
  )
}

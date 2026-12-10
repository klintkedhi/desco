import { Link } from 'react-router'
import { gamePath, games } from '../games/registry'
import { formatPlayers } from '../shared/format'
import { accentStyle } from '../shared/theme/theme'
import { AccountButton } from '../shared/account/AccountButton'
import { ThemeToggle } from '../shared/theme/ThemeToggle'
import { Logo } from '../shared/ui/Logo'
import './Home.css'

export function Home() {
  return (
    <main className="page">
      <header className="topbar">
        <span />
        <div className="topbar__actions">
          <AccountButton />
          <ThemeToggle />
        </div>
      </header>

      <section className="home__hero">
        <h1>
          <Logo size="lg" />
        </h1>
        <p className="muted">Un telefono, tutta la compagnia. Scegli un gioco e passatelo di mano in mano.</p>
      </section>

      <section aria-labelledby="giochi-titolo">
        <h2 id="giochi-titolo" className="visually-hidden">
          Giochi
        </h2>
        <ul className="home__games">
          {games.map((game) => (
            <li key={game.id}>
              <Link to={gamePath(game.id)} className="game-card" style={accentStyle(game.color)}>
                <span className="game-card__icon" aria-hidden="true">
                  {game.icon}
                </span>
                <span className="game-card__body">
                  <span className="game-card__name">{game.name}</span>
                  <span className="game-card__desc">{game.description}</span>
                  <span className="game-card__tags">
                    <span className="tag">{formatPlayers(game.minPlayers, game.maxPlayers)}</span>
                    {game.teamBased && <span className="tag">A squadre</span>}
                  </span>
                </span>
                <span className="game-card__arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

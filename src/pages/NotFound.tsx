import { Link } from 'react-router'
import { Logo } from '../shared/ui/Logo'

export function NotFound() {
  return (
    <main className="page">
      <header className="topbar">
        <Logo />
      </header>
      <div className="card">
        <h1>Pagina non trovata</h1>
        <p className="muted" style={{ margin: 'var(--space-3) 0 var(--space-5)' }}>
          Questo gioco non esiste, o non c'è più.
        </p>
        <Link to="/" className="btn btn--primary btn--block">
          Torna ai giochi
        </Link>
      </div>
    </main>
  )
}

import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { AccountProvider } from './shared/account/AccountProvider'

// Pagine caricate solo quando servono: la home si apre più in fretta.
const GamePage = lazy(() => import('./pages/GamePage').then((m) => ({ default: m.GamePage })))
const AccountPage = lazy(() => import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })))

function Loading() {
  return <p className="page muted">Caricamento…</p>
}

export function App() {
  return (
    <AccountProvider>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/giochi/:id" element={<GamePage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AccountProvider>
  )
}

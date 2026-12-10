import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAccount } from '../shared/account/accountContext'
import { formatInviteCode, type Group } from '../shared/account/groups'
import { describeError } from '../shared/supabase/errors'
import { ThemeToggle } from '../shared/theme/ThemeToggle'
import { ConfirmButton } from '../shared/ui/ConfirmButton'
import './AccountPage.css'

/** Errore arrivato nell'indirizzo dal link email (es. link scaduto). */
function readUrlError(): string | null {
  const params = new URLSearchParams(window.location.search + window.location.hash.replace(/^#/, '&'))
  const description = params.get('error_description')
  return description ? describeError({ message: description }) : null
}

export function AccountPage() {
  const account = useAccount()

  return (
    <main className="page">
      <header className="topbar">
        <Link to="/" className="btn btn--ghost">
          ← Giochi
        </Link>
        <ThemeToggle />
      </header>

      <h1 className="account__title">Account e gruppi</h1>

      {!account.configured ? (
        <div className="card">
          <p>
            L’accesso non è disponibile perché Supabase non è configurato. Puoi giocare lo stesso: la memoria dei
            contenuti usciti resta su questo dispositivo.
          </p>
        </div>
      ) : account.loading ? (
        <p className="muted">Caricamento…</p>
      ) : !account.user ? (
        <LoginForm />
      ) : (
        <>
          <GroupsSection />
          <section className="card stack">
            <p>
              Accesso fatto come <strong>{account.user.email}</strong>.
            </p>
            <button type="button" className="btn btn--ghost" onClick={() => void account.signOut()}>
              Esci
            </button>
          </section>
        </>
      )}
    </main>
  )
}

function LoginForm() {
  const account = useAccount()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(readUrlError)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    setError(null)
    try {
      await account.signInWithEmail(email)
      setStatus('sent')
    } catch (err) {
      setError(describeError(err))
      setStatus('idle')
    }
  }

  if (status === 'sent') {
    return (
      <section className="card stack" aria-live="polite">
        <h2 className="account__section-title">Controlla la posta 📬</h2>
        <p>
          Ti abbiamo mandato un link di accesso a <strong>{email.trim()}</strong>. Aprilo da questo dispositivo, con
          questo browser.
        </p>
        <button type="button" className="btn btn--ghost" onClick={() => setStatus('idle')}>
          Usa un’altra email
        </button>
      </section>
    )
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h2 className="account__section-title">Accedi</h2>
      <p className="muted">
        Niente password: ricevi un link via email. Con l’accesso puoi creare un gruppo e condividere con gli amici la
        memoria delle carte già uscite.
      </p>
      <p className="muted">
        Se ricevi un errore di troppe richieste, è stato raggiunto il limite di email gratuite: riprova più tardi. Nel
        frattempo puoi giocare tranquillamente anche senza accesso.
      </p>
      <label className="account__field">
        <span className="field-label">Email</span>
        <input
          className="input"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@esempio.it"
        />
      </label>
      {error && <p className="account__error">{error}</p>}
      <button type="submit" className="btn btn--primary btn--block" disabled={status === 'sending'}>
        {status === 'sending' ? 'Invio in corso…' : 'Inviami il link'}
      </button>
    </form>
  )
}

function GroupsSection() {
  const account = useAccount()

  return (
    <>
      <section className="card stack" aria-labelledby="groups-title">
        <h2 id="groups-title" className="account__section-title">
          I tuoi gruppi
        </h2>
        {account.groups.length === 0 ? (
          <p className="muted">
            Non fai ancora parte di nessun gruppo. Creane uno o entra con il codice che ti hanno dato. Finché non hai un
            gruppo, la memoria resta su questo dispositivo.
          </p>
        ) : (
          <>
            <p className="muted">Il gruppo attivo è quello con cui state giocando: la memoria delle carte uscite è sua.</p>
            <ul className="groups-list">
              {account.groups.map((group) => (
                <GroupItem key={group.id} group={group} active={group.id === account.activeGroup?.id} />
              ))}
            </ul>
          </>
        )}
      </section>

      <CreateGroupForm />
      <JoinGroupForm />
    </>
  )
}

function GroupItem({ group, active }: { group: Group; active: boolean }) {
  const account = useAccount()
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const code = formatInviteCode(group.inviteCode)

  const run = async (action: () => Promise<void>) => {
    setError(null)
    try {
      await action()
    } catch (e) {
      setError(describeError(e))
    }
  }

  return (
    <li className={`group-item${active ? ' group-item--active' : ''}`}>
      <div className="group-item__head">
        <span className="group-item__name">{group.name}</span>
        {active ? (
          <span className="group-item__badge">Attivo</span>
        ) : (
          <button type="button" className="btn btn--ghost" onClick={() => account.setActiveGroup(group.id)}>
            Gioca con questo
          </button>
        )}
      </div>

      <div className="group-item__code">
        <span className="muted">Codice invito</span>
        <code>{code}</code>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(group.inviteCode)
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            } catch {
              setError('Copia non riuscita: detta il codice a voce.')
            }
          }}
        >
          {copied ? 'Copiato ✓' : 'Copia'}
        </button>
      </div>

      {error && <p className="account__error">{error}</p>}

      <ConfirmButton
        label={group.role === 'owner' ? 'Elimina gruppo' : 'Esci dal gruppo'}
        question={
          group.role === 'owner'
            ? `Eliminare «${group.name}» per tutti, con la sua memoria? Non si può annullare.`
            : `Uscire da «${group.name}»? Potrai rientrare con il codice invito.`
        }
        confirmLabel={group.role === 'owner' ? 'Sì, elimina' : 'Sì, esci'}
        onConfirm={() =>
          run(() => (group.role === 'owner' ? account.deleteGroup(group.id) : account.leaveGroup(group.id)))
        }
      />
    </li>
  )
}

function CreateGroupForm() {
  const account = useAccount()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <form
      className="card stack"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        setError(null)
        try {
          await account.createGroup(name)
          setName('')
        } catch (err) {
          setError(describeError(err))
        } finally {
          setBusy(false)
        }
      }}
    >
      <h2 className="account__section-title">Crea un gruppo</h2>
      <label className="account__field">
        <span className="field-label">Nome del gruppo</span>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Amici del giovedì"
          maxLength={60}
          required
        />
      </label>
      {error && <p className="account__error">{error}</p>}
      <button type="submit" className="btn btn--primary" disabled={busy || name.trim() === ''}>
        {busy ? 'Creo…' : 'Crea gruppo'}
      </button>
    </form>
  )
}

function JoinGroupForm() {
  const account = useAccount()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [joined, setJoined] = useState<string | null>(null)

  return (
    <form
      className="card stack"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        setError(null)
        setJoined(null)
        try {
          const group = await account.joinGroup(code)
          setJoined(group.name)
          setCode('')
        } catch (err) {
          setError(describeError(err))
        } finally {
          setBusy(false)
        }
      }}
    >
      <h2 className="account__section-title">Entra in un gruppo</h2>
      <label className="account__field">
        <span className="field-label">Codice invito</span>
        <input
          className="input account__code-input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="ABCD-EFGH"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={12}
          required
        />
      </label>
      {error && <p className="account__error">{error}</p>}
      {joined && <p aria-live="polite">Sei entrato in «{joined}».</p>}
      <button type="submit" className="btn btn--primary" disabled={busy || code.trim() === ''}>
        {busy ? 'Entro…' : 'Entra'}
      </button>
    </form>
  )
}

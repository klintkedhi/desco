import { useState } from 'react'
import { describeError } from '../supabase/errors'
import { useAccount } from './accountContext'
import './JoinGroupForm.css'

interface JoinGroupFormProps {
  /** Dentro un altro riquadro (es. memoria del gioco): niente bordo né titolo grande. */
  embedded?: boolean
}

/**
 * Entra in un gruppo con il codice invito. Funziona anche senza email:
 * se non c'è un accesso, crea un utente anonimo legato a questo browser.
 */
export function JoinGroupForm({ embedded = false }: JoinGroupFormProps) {
  const account = useAccount()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [joined, setJoined] = useState<string | null>(null)
  const needsNoEmail = !account.user

  return (
    <form
      className={embedded ? 'join-group stack' : 'card join-group stack'}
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
      {embedded ? (
        <h3 className="join-group__title">Hai il codice di un gruppo?</h3>
      ) : (
        <h2 className="join-group__title join-group__title--large">Entra in un gruppo</h2>
      )}
      {needsNoEmail && (
        <p className="muted join-group__hint">
          Non serve l’email: inserisci il codice che ti ha dato chi ha creato il gruppo e condividete la memoria delle
          carte.
        </p>
      )}
      <div className="join-group__row">
        <label className="visually-hidden" htmlFor={embedded ? 'join-code-embedded' : 'join-code'}>
          Codice invito
        </label>
        <input
          id={embedded ? 'join-code-embedded' : 'join-code'}
          className="input join-group__input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="ABCD-EFGH"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={12}
          required
        />
        <button type="submit" className="btn btn--primary" disabled={busy || code.trim() === ''}>
          {busy ? 'Entro…' : 'Entra'}
        </button>
      </div>
      {error && <p className="join-group__error">{error}</p>}
      {joined && <p aria-live="polite">Sei entrato in «{joined}». La memoria delle carte ora è del gruppo.</p>}
    </form>
  )
}

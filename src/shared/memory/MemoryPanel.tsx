import { useState } from 'react'
import { Link } from 'react-router'
import { useAccount } from '../account/accountContext'
import { JoinGroupForm } from '../account/JoinGroupForm'
import { describeError } from '../supabase/errors'
import { ConfirmButton } from '../ui/ConfirmButton'
import { countFresh, usedInCatalog, type CatalogItem } from './keys'
import type { UsedItems } from './useUsedItems'
import './MemoryPanel.css'

interface MemoryPanelProps {
  catalog: readonly CatalogItem[]
  memory: UsedItems
  /** Nome plurale dei contenuti, es. "carte" (testi al femminile). */
  noun: string
  /** Nome singolare, es. "carta". */
  singular: string
}

/** Contatore dei contenuti rimasti, elenco di quelli usciti e "Azzera memoria". */
export function MemoryPanel({ catalog, memory, noun, singular }: MemoryPanelProps) {
  const account = useAccount()
  const [message, setMessage] = useState<string | null>(null)
  const fresh = countFresh(catalog, memory.used)
  const usedItems = usedInCatalog(catalog, memory.used)

  return (
    <section className="card stack memory-panel" aria-labelledby="memory-title">
      <h2 id="memory-title" className="memory-panel__title">
        Memoria {noun}
      </h2>

      {memory.loading ? (
        <p className="muted">Carico la memoria…</p>
      ) : (
        <>
          <p className="memory-panel__count">
            <strong>{fresh}</strong> {noun} mai uscite su {catalog.length}
            <span className="muted"> · {usedItems.length} già uscite</span>
          </p>
          <p className="muted memory-panel__source">
            {memory.source.kind === 'group' ? (
              <>Memoria condivisa dal gruppo «{memory.source.groupName}».</>
            ) : account.configured ? (
              <>
                Memoria salvata solo su questo dispositivo.
              </>
            ) : (
              <>Memoria salvata solo su questo dispositivo.</>
            )}{' '}
            Le {noun} uscite non tornano finché ce ne sono di nuove.
          </p>
          {memory.source.kind === 'local' && account.configured && !account.loading && (
            <>
              <JoinGroupForm embedded />
              <p className="muted memory-panel__note">
                Vuoi creare un gruppo tuo? <Link to="/account">Accedi con email</Link>. Se l’accesso con email viene
                bloccato, è stato raggiunto il limite di email gratuite: puoi giocare tranquillamente lo stesso.
              </p>
            </>
          )}

          {memory.error && <p className="memory-panel__error">{memory.error}</p>}

          <details className="memory-panel__list">
            <summary>Vedi le {noun} uscite</summary>
            <p className="muted">
              {usedItems.length > 0 ? usedItems.map((i) => i.label).join(', ') : `Nessuna ${singular} uscita finora.`}
            </p>
          </details>

          {usedItems.length > 0 && (
            <ConfirmButton
              label="Azzera memoria"
              question={`Tutte le ${noun} torneranno come nuove${
                memory.source.kind === 'group' ? `, per tutto il gruppo «${memory.source.groupName}»` : ''
              }. Non si può annullare.`}
              confirmLabel="Sì, azzera"
              onConfirm={async () => {
                try {
                  await memory.clear()
                  setMessage('Memoria azzerata.')
                } catch (e) {
                  setMessage(describeError(e))
                }
              }}
            />
          )}
          {message && (
            <p className="muted" aria-live="polite">
              {message}
            </p>
          )}
        </>
      )}
    </section>
  )
}

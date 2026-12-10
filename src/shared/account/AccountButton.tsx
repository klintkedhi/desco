import { Link } from 'react-router'
import { useAccount } from './accountContext'

/** Collegamento alla pagina account: "Accedi", oppure il gruppo attivo. */
export function AccountButton() {
  const account = useAccount()
  if (!account.configured) return null

  const label = account.loading
    ? '…'
    : !account.user
      ? 'Accedi'
      : account.activeGroup
        ? `👥 ${account.activeGroup.name}`
        : '👤 Account'

  return (
    <Link to="/account" className="btn btn--ghost account-button" aria-label={`Account e gruppi: ${label}`}>
      <span className="account-button__label">{label}</span>
    </Link>
  )
}

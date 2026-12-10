import type { User } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { Group } from './groups'

export interface AccountState {
  /** false se Supabase non è configurato: niente account, solo memoria locale. */
  configured: boolean
  /** true finché non si sa se l'utente è collegato (e non sono caricati i suoi gruppi). */
  loading: boolean
  user: User | null
  groups: Group[]
  /** Gruppo con cui si sta giocando: la memoria dei contenuti usciti è la sua. */
  activeGroup: Group | null
  setActiveGroup: (groupId: string) => void
  signInWithEmail: (email: string) => Promise<void>
  signOut: () => Promise<void>
  createGroup: (name: string) => Promise<Group>
  joinGroup: (code: string) => Promise<Group>
  leaveGroup: (groupId: string) => Promise<void>
  deleteGroup: (groupId: string) => Promise<void>
}

export const AccountContext = createContext<AccountState | null>(null)

export function useAccount(): AccountState {
  const value = useContext(AccountContext)
  if (!value) throw new Error('useAccount va usato dentro <AccountProvider>')
  return value
}

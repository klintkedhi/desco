import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../supabase/client'
import { AccountContext, type AccountState } from './accountContext'
import * as api from './groups'

const ACTIVE_GROUP_KEY = 'desco:gruppo-attivo'
const NO_GROUPS: api.Group[] = []

function readSavedGroupId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_GROUP_KEY)
  } catch {
    return null
  }
}

/** Dopo il login con il link, toglie dall'indirizzo i parametri del callback. */
function cleanAuthParams() {
  const url = new URL(window.location.href)
  if (!url.searchParams.has('code')) return
  url.searchParams.delete('code')
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(supabase !== null)
  const [groups, setGroups] = useState<api.Group[]>([])
  const [groupsLoadedFor, setGroupsLoadedFor] = useState<string | null>(null)
  const [savedGroupId, setSavedGroupId] = useState(readSavedGroupId)

  const user = session?.user ?? null
  const userId = user?.id ?? null

  // Sessione: quella salvata, poi gli aggiornamenti (login dal link, logout, rinnovo).
  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setAuthLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      // Qui solo aggiornamenti di stato: niente chiamate a Supabase nel callback.
      setSession(newSession)
      setAuthLoading(false)
      if (event === 'SIGNED_IN') cleanAuthParams()
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const refreshGroups = useCallback(async () => {
    if (!supabase || !userId) return
    try {
      setGroups(await api.listGroups(supabase, userId))
    } finally {
      setGroupsLoadedFor(userId)
    }
  }, [userId])

  useEffect(() => {
    if (!userId) return
    void refreshGroups().catch(() => {
      // Senza gruppi caricati si gioca con la memoria locale.
    })
  }, [userId, refreshGroups])

  const setActiveGroup = useCallback((groupId: string) => {
    setSavedGroupId(groupId)
    try {
      localStorage.setItem(ACTIVE_GROUP_KEY, groupId)
    } catch {
      // ignora
    }
  }, [])

  // Gruppi dell'utente collegato (dopo un logout quelli vecchi non si vedono più).
  const visibleGroups = userId && groupsLoadedFor === userId ? groups : NO_GROUPS

  const value = useMemo<AccountState>(() => {
    const client = supabase
    const requireClient = () => {
      if (!client) throw new Error('Supabase non è configurato')
      return client
    }
    const requireUser = () => {
      if (!userId) throw new Error('Accesso richiesto')
      return userId
    }

    return {
      configured: client !== null,
      loading: authLoading || (userId !== null && groupsLoadedFor !== userId),
      user,
      isAnonymous: user?.is_anonymous ?? false,
      groups: visibleGroups,
      activeGroup: userId ? api.pickActiveGroup(visibleGroups, savedGroupId) : null,
      setActiveGroup,

      async signInWithEmail(email) {
        const { error } = await requireClient().auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: `${window.location.origin}/account`, shouldCreateUser: true },
        })
        if (error) throw error
      },

      async signOut() {
        const { error } = await requireClient().auth.signOut()
        if (error) throw error
      },

      async createGroup(name) {
        const group = await api.createGroup(requireClient(), name)
        await refreshGroups()
        setActiveGroup(group.id)
        return group
      },

      async joinGroup(code) {
        const client = requireClient()
        // Controllo prima del codice, per non creare utenti anonimi inutili.
        if (!api.looksLikeInviteCode(code)) throw new Error('Codice invito non valido')
        let uid = userId
        if (!uid) {
          // Niente email: un utente anonimo legato a questo browser.
          const { data, error } = await client.auth.signInAnonymously()
          if (error) throw error
          uid = data.user?.id ?? null
          if (!uid) throw new Error('Ingresso non riuscito')
        }
        const group = await api.joinGroup(client, code)
        setGroups(await api.listGroups(client, uid))
        setGroupsLoadedFor(uid)
        setActiveGroup(group.id)
        return group
      },

      async leaveGroup(groupId) {
        await api.leaveGroup(requireClient(), groupId, requireUser())
        await refreshGroups()
      },

      async deleteGroup(groupId) {
        await api.deleteGroup(requireClient(), groupId)
        await refreshGroups()
      },
    }
  }, [authLoading, user, userId, visibleGroups, groupsLoadedFor, savedGroupId, setActiveGroup, refreshGroups])

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

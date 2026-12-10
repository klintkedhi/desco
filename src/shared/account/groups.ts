import type { SupabaseClient } from '@supabase/supabase-js'

export interface Group {
  id: string
  name: string
  inviteCode: string
  role: 'owner' | 'member'
}

interface GroupRow {
  id: string
  name: string
  invite_code: string
}

function toGroup(row: GroupRow, role: Group['role']): Group {
  return { id: row.id, name: row.name, inviteCode: row.invite_code, role }
}

/** Gruppi di cui l'utente fa parte, in ordine alfabetico. */
export async function listGroups(client: SupabaseClient, userId: string): Promise<Group[]> {
  const { data, error } = await client
    .from('group_members')
    .select('role, groups(id, name, invite_code)')
    .eq('user_id', userId)
  if (error) throw error

  const rows = (data ?? []) as unknown as { role: Group['role']; groups: GroupRow | null }[]
  return rows
    .filter((r) => r.groups !== null)
    .map((r) => toGroup(r.groups!, r.role))
    .sort((a, b) => a.name.localeCompare(b.name, 'it'))
}

export async function createGroup(client: SupabaseClient, name: string): Promise<Group> {
  const { data, error } = await client.rpc('create_group', { p_name: name.trim() })
  if (error) throw error
  return toGroup(data as GroupRow, 'owner')
}

export async function joinGroup(client: SupabaseClient, code: string): Promise<Group> {
  const { data, error } = await client.rpc('join_group', { p_code: normalizeInviteCode(code) })
  if (error) throw error
  return toGroup(data as GroupRow, 'member')
}

export async function leaveGroup(client: SupabaseClient, groupId: string, userId: string): Promise<void> {
  const { error } = await client.from('group_members').delete().eq('group_id', groupId).eq('user_id', userId)
  if (error) throw error
}

export async function deleteGroup(client: SupabaseClient, groupId: string): Promise<void> {
  const { error } = await client.from('groups').delete().eq('id', groupId)
  if (error) throw error
}

/** "abcd efgh" → "ABCDEFGH". */
export function normalizeInviteCode(code: string): string {
  return code.replace(/[^0-9a-z]/gi, '').toUpperCase()
}

/** Lunghezza dei codici invito generati dal database. */
export const INVITE_CODE_LENGTH = 8

/** true se il codice ha la forma giusta (non dice se il gruppo esiste). */
export function looksLikeInviteCode(code: string): boolean {
  return normalizeInviteCode(code).length === INVITE_CODE_LENGTH
}

/** "ABCDEFGH" → "ABCD-EFGH", più leggibile da dettare. */
export function formatInviteCode(code: string): string {
  return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code
}

/** Sceglie il gruppo attivo: quello salvato se esiste ancora, altrimenti il primo. */
export function pickActiveGroup(groups: readonly Group[], savedId: string | null): Group | null {
  return groups.find((g) => g.id === savedId) ?? groups[0] ?? null
}

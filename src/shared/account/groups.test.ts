import { describe, expect, it } from 'vitest'
import { formatInviteCode, looksLikeInviteCode, normalizeInviteCode, pickActiveGroup, type Group } from './groups'

const g = (id: string): Group => ({ id, name: id, inviteCode: 'X', role: 'member' })

describe('gruppi', () => {
  it('normalizza e formatta i codici invito', () => {
    expect(normalizeInviteCode(' abcd efgh ')).toBe('ABCDEFGH')
    expect(normalizeInviteCode('27hp-y6ye')).toBe('27HPY6YE')
    expect(looksLikeInviteCode('27HP-Y6YE')).toBe(true)
    expect(looksLikeInviteCode('ABC')).toBe(false)
    expect(formatInviteCode('ABCDEFGH')).toBe('ABCD-EFGH')
  })

  it('sceglie il gruppo attivo salvato, o il primo', () => {
    expect(pickActiveGroup([g('a'), g('b')], 'b')?.id).toBe('b')
    expect(pickActiveGroup([g('a'), g('b')], 'sparito')?.id).toBe('a')
    expect(pickActiveGroup([], 'a')).toBeNull()
  })
})

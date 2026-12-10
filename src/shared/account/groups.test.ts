import { describe, expect, it } from 'vitest'
import { formatInviteCode, normalizeInviteCode, pickActiveGroup, type Group } from './groups'

const g = (id: string): Group => ({ id, name: id, inviteCode: 'X', role: 'member' })

describe('gruppi', () => {
  it('normalizza e formatta i codici invito', () => {
    expect(normalizeInviteCode(' abcd-efgh '.replace('-', ' '))).toBe('ABCDEFGH')
    expect(formatInviteCode('ABCDEFGH')).toBe('ABCD-EFGH')
  })

  it('sceglie il gruppo attivo salvato, o il primo', () => {
    expect(pickActiveGroup([g('a'), g('b')], 'b')?.id).toBe('b')
    expect(pickActiveGroup([g('a'), g('b')], 'sparito')?.id).toBe('a')
    expect(pickActiveGroup([], 'a')).toBeNull()
  })
})

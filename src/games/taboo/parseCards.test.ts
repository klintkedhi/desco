import { describe, expect, it } from 'vitest'
import { parseCardFile } from './parseCards'

describe('lettura dei file di carte', () => {
  it('legge una carta per riga, ignorando commenti e righe vuote', () => {
    const text = '# Cibo\n\nPizza | mozzarella | pomodoro | forno | Napoli | margherita\r\nPane|forno|farina|fornaio|panino|mollica\n'
    expect(parseCardFile(text)).toEqual([
      { w: 'Pizza', f: ['mozzarella', 'pomodoro', 'forno', 'Napoli', 'margherita'] },
      { w: 'Pane', f: ['forno', 'farina', 'fornaio', 'panino', 'mollica'] },
    ])
  })

  it('segnala file e riga di una carta non valida', () => {
    expect(() => parseCardFile('Pizza | mozzarella | pomodoro', 'cibo.txt')).toThrow(/cibo\.txt, riga 1/)
    expect(() => parseCardFile('# ok\nPizza | a | b | c | d | ', 'cibo.txt')).toThrow(/riga 2/)
  })
})

/** Una carta di Taboo: parola da indovinare (w) e parole proibite (f). */
export interface TabooCard {
  w: string
  f: string[]
}

export const FORBIDDEN_PER_CARD = 5

/**
 * Legge un file di carte: una carta per riga, nel formato
 *   Parola | proibita 1 | proibita 2 | proibita 3 | proibita 4 | proibita 5
 * Le righe vuote e quelle che iniziano con # sono ignorate.
 * Una riga non valida genera un errore con file e numero di riga.
 */
export function parseCardFile(text: string, fileName = 'carte'): TabooCard[] {
  const cards: TabooCard[] = []
  text.split(/\r?\n/).forEach((rawLine, i) => {
    const line = rawLine.trim()
    if (line === '' || line.startsWith('#')) return
    const parts = line.split('|').map((p) => p.trim())
    const [w, ...f] = parts
    if (!w || f.length !== FORBIDDEN_PER_CARD || f.some((x) => x === '')) {
      throw new Error(
        `${fileName}, riga ${i + 1}: servono una parola e ${FORBIDDEN_PER_CARD} parole proibite separate da "|" → "${line}"`,
      )
    }
    cards.push({ w, f })
  })
  return cards
}

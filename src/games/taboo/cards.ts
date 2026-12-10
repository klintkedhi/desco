import { parseCardFile, type TabooCard } from './parseCards'

export type { TabooCard } from './parseCards'

/**
 * Le carte stanno in file di testo in ./carte/, una per riga:
 *   Parola | proibita | proibita | proibita | proibita | proibita
 * Per aggiungere, togliere o correggere carte basta modificare quei file.
 */
const files = import.meta.glob<string>('./carte/*.txt', { query: '?raw', import: 'default', eager: true })

/** Mazzo completo di Taboo. */
export const CARDS: readonly TabooCard[] = Object.keys(files)
  .sort()
  .flatMap((path) => parseCardFile(files[path], path.replace('./carte/', '')))

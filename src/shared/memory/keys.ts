/**
 * Chiave stabile di un contenuto (es. la parola di una carta), usata in used_items.item_key.
 * Ignora maiuscole, accenti e punteggiatura: "Caffè" → "caffe", "Torre di Pisa" → "torre-di-pisa".
 */
export function itemKey(text: string): string {
  return text
    .toLocaleLowerCase('it')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Qualunque insieme di chiavi già uscite (Set o Map). */
export interface UsedLookup {
  has(key: string): boolean
}

export interface CatalogItem {
  key: string
  label: string
}

/** Quanti contenuti del catalogo non sono ancora usciti. */
export function countFresh(catalog: readonly CatalogItem[], used: UsedLookup): number {
  return catalog.filter((item) => !used.has(item.key)).length
}

/** Contenuti del catalogo già usciti, in ordine alfabetico. */
export function usedInCatalog(catalog: readonly CatalogItem[], used: UsedLookup): CatalogItem[] {
  return catalog.filter((item) => used.has(item.key)).sort((a, b) => a.label.localeCompare(b.label, 'it'))
}

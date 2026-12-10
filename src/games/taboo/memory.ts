import { itemKey, type CatalogItem, type UsedLookup } from '../../shared/memory/keys'
import { CARDS } from './cards'

export const TABOO_GAME_ID = 'taboo'

/** Le carte come contenuti per la memoria: chiave stabile (dalla parola) e nome. */
export const TABOO_CATALOG: readonly CatalogItem[] = CARDS.map((card) => ({ key: itemKey(card.w), label: card.w }))

export function cardKey(index: number): string {
  return TABOO_CATALOG[index].key
}

/** Carte ancora nel mazzo che non sono mai uscite per il gruppo (o sul dispositivo). */
export function freshCardsLeft(deckCards: readonly number[], used: UsedLookup): number {
  return deckCards.filter((i) => !used.has(cardKey(i))).length
}

/** Sotto questa soglia di carte nuove la schermata di passaggio avvisa. */
export const LOW_FRESH_CARDS = 15

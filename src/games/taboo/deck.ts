/**
 * Mazzo di Taboo per una partita. Contiene gli indici delle carte (in CARDS)
 * non ancora pescate: una carta pescata non torna mai nel mazzo, a meno che
 * non venga rimessa in cima con "Annulla ultima". Così nella stessa partita
 * nessuna carta si ripete, nemmeno tra squadre diverse.
 */

export interface Deck {
  /** Carte ancora da pescare; la cima del mazzo è l'ultimo elemento. */
  readonly cards: readonly number[]
}

export type RandomFn = () => number

/** Mescola con Fisher–Yates, senza modificare l'array originale. */
export function shuffle<T>(items: readonly T[], random: RandomFn = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Istante in cui una carta è uscita in una partita precedente; undefined se mai uscita. */
export type SeenAt = (card: number) => number | undefined

/**
 * Nuovo mazzo mescolato con le carte da 0 a cardCount − 1.
 * Con `seenAt`:
 * - le carte mai uscite stanno in cima, mescolate;
 * - sotto ci sono quelle già uscite, dalla vista più tempo fa (subito sotto le nuove)
 *   alla più recente (in fondo). Escono solo quando le nuove finiscono, e per prime
 *   tornano quelle che il gruppo ricorda meno.
 */
export function createDeck(cardCount: number, random: RandomFn = Math.random, seenAt: SeenAt = () => undefined): Deck {
  const all = Array.from({ length: cardCount }, (_, i) => i)
  const fresh = all.filter((i) => seenAt(i) === undefined)
  // Mescolate prima e poi ordinate (ordinamento stabile): a parità di istante l'ordine è casuale.
  const seen = shuffle(
    all.filter((i) => seenAt(i) !== undefined),
    random,
  ).sort((a, b) => seenAt(b)! - seenAt(a)!)
  // La cima è l'ultimo elemento: in fondo le viste più di recente, poi le più vecchie, in cima le nuove.
  return { cards: [...seen, ...shuffle(fresh, random)] }
}

export function cardsLeft(deck: Deck): number {
  return deck.cards.length
}

/** Pesca la carta in cima; card è null se il mazzo è finito. */
export function drawCard(deck: Deck): { card: number | null; deck: Deck } {
  if (deck.cards.length === 0) return { card: null, deck }
  return { card: deck.cards[deck.cards.length - 1], deck: { cards: deck.cards.slice(0, -1) } }
}

/** Rimette una carta in cima al mazzo (serve ad "Annulla ultima"). */
export function putBack(deck: Deck, card: number): Deck {
  if (deck.cards.includes(card)) return deck
  return { cards: [...deck.cards, card] }
}

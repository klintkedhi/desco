import { describe, expect, it } from 'vitest'
import { cardsLeft, createDeck, drawCard, putBack, shuffle } from './deck'
import { seeded } from './test-utils'

describe('mazzo', () => {
  it('contiene ogni carta una sola volta', () => {
    const deck = createDeck(50, seeded(1))
    expect(cardsLeft(deck)).toBe(50)
    expect([...deck.cards].sort((a, b) => a - b)).toEqual(Array.from({ length: 50 }, (_, i) => i))
  })

  it('è mescolato, e in modo diverso con semi diversi', () => {
    const ordered = Array.from({ length: 30 }, (_, i) => i)
    const a = createDeck(30, seeded(1)).cards
    const b = createDeck(30, seeded(2)).cards
    expect(a).not.toEqual(ordered)
    expect(a).not.toEqual(b)
  })

  it('shuffle non modifica l’array originale', () => {
    const items = [1, 2, 3, 4]
    shuffle(items, seeded(3))
    expect(items).toEqual([1, 2, 3, 4])
  })

  it('pescando tutto non esce mai una carta due volte', () => {
    let deck = createDeck(40, seeded(7))
    const drawn: number[] = []
    for (;;) {
      const result = drawCard(deck)
      if (result.card === null) break
      drawn.push(result.card)
      deck = result.deck
    }
    expect(drawn).toHaveLength(40)
    expect(new Set(drawn).size).toBe(40)
  })

  it('propone prima le carte mai uscite, poi quelle già uscite', () => {
    const used = new Set([0, 2, 4, 6, 8])
    let deck = createDeck(10, seeded(5), (i) => (used.has(i) ? 1000 : undefined))
    const drawn: number[] = []
    for (let i = 0; i < 10; i++) {
      const r = drawCard(deck)
      drawn.push(r.card!)
      deck = r.deck
    }
    expect(drawn.slice(0, 5).every((c) => !used.has(c))).toBe(true)
    expect(drawn.slice(5).every((c) => used.has(c))).toBe(true)
    expect(new Set(drawn).size).toBe(10)
  })

  it('se tutte le carte sono già uscite, le ripropone tutte', () => {
    const deck = createDeck(6, seeded(5), () => 1)
    expect([...deck.cards].sort()).toEqual([0, 1, 2, 3, 4, 5])
  })

  it('tra le carte già uscite, tornano prima quelle viste più tempo fa', () => {
    // carta → istante in cui è uscita; la 3 non è mai uscita
    const seen: Record<number, number> = { 0: 500, 1: 100, 2: 300, 4: 200 }
    let deck = createDeck(5, seeded(9), (i) => seen[i])
    const drawn: number[] = []
    for (let i = 0; i < 5; i++) {
      const r = drawCard(deck)
      drawn.push(r.card!)
      deck = r.deck
    }
    expect(drawn).toEqual([3, 1, 4, 2, 0])
  })

  it('restituisce null quando il mazzo è finito', () => {
    const { card, deck } = drawCard({ cards: [] })
    expect(card).toBeNull()
    expect(cardsLeft(deck)).toBe(0)
  })

  it('rimette una carta in cima, senza duplicarla', () => {
    const first = drawCard(createDeck(5, seeded(4)))
    const back = putBack(first.deck, first.card!)
    expect(drawCard(back).card).toBe(first.card)
    expect(putBack(back, first.card!)).toBe(back)
  })
})

import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanLink, parsePrice, personStep, totals, type Gift } from './gifts.ts'

const gift = (step: Gift['step'], price?: number): Gift => ({ id: step + price, name: 'x', step, price })

test('parsePrice', () => {
  assert.equal(parsePrice('1 290,50'), 1290.5)
  assert.equal(parsePrice('490'), 490)
  assert.equal(parsePrice(''), undefined)
  assert.equal(parsePrice('abc'), undefined)
  assert.equal(parsePrice('-5'), undefined)
})

test('cleanLink keeps only http(s)', () => {
  assert.equal(cleanLink('alza.cz/x'), 'https://alza.cz/x')
  assert.equal(cleanLink('http://a.cz/'), 'http://a.cz/')
  assert.equal(cleanLink('javascript:alert(1)'), undefined)
  assert.equal(cleanLink('  '), undefined)
})

test('totals: ideas are planned, not spent', () => {
  const t = totals([gift('idea', 600), gift('bought', 490), gift('received', 1290), gift('idea')])
  assert.deepEqual(t, { planned: 2380, spent: 1780, received: 1, count: 4 })
})

test('personStep is the least advanced gift', () => {
  assert.equal(personStep([]), 'none')
  assert.equal(personStep([gift('received'), gift('idea')]), 'idea')
  assert.equal(personStep([gift('received'), gift('bought')]), 'bought')
  assert.equal(personStep([gift('received')]), 'received')
})

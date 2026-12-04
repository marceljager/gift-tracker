import type { Gift, Person, Step } from './gifts.ts'

const person = (id: string, name: string, gifts: (Omit<Gift, 'id' | 'step'> & { step?: Step })[]): Person => ({
  id,
  name,
  gifts: gifts.map((g, i) => ({ step: 'idea', ...g, id: `${id}-${i}` })),
})

/** Dummy list shown on a device that has never saved anything. */
export const SAMPLE: Person[] = [
  person('mama', 'Máma', [
    { name: 'Wool scarf, the green one', step: 'bought', price: 890, link: 'https://www.zalando.cz/', note: 'size M' },
    { name: 'Cookbook: Ottolenghi Simple', price: 640, link: 'https://www.knihydobrovsky.cz/' },
    { name: 'Hand cream set', step: 'received', price: 350 },
  ]),
  person('tata', 'Táta', [
    { name: 'Headlamp', step: 'received', price: 1290 },
    { name: 'Fishing magazine subscription', step: 'bought', price: 720, note: '12 issues' },
    { name: 'Leather work gloves', price: 450 },
  ]),
  person('ondra', 'Ondra', []),
  person('babi', 'Babička Jarmila', [
    { name: 'Photo calendar 2027', note: 'use the summer photos from Šumava' },
    { name: 'Tea sampler', step: 'bought', price: 380 },
  ]),
  person('klara', 'Klára', [
    { name: 'Running jacket', step: 'bought', price: 2190, link: 'https://www.decathlon.cz/', note: 'size S, dark blue' },
    { name: 'Concert tickets', step: 'received', price: 1580 },
    { name: 'Board game: Cascadia', price: 890 },
  ]),
  person('petr', 'Petr', [
    { name: 'Mechanical keyboard', price: 2490, link: 'https://www.alza.cz/' },
    { name: 'Coffee beans', step: 'received', price: 420 },
  ]),
  person('eliska', 'Eliška', [
    { name: 'Lego Botanical flowers', step: 'received', price: 1190 },
    { name: 'Sketchbook and pencils', step: 'received', price: 560 },
  ]),
  person('jirka', 'Strejda Jirka', [{ name: 'Whisky glasses', step: 'bought', price: 990 }]),
  person('lucka', 'Lucka', []),
]

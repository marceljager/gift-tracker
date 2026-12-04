import type { Dict } from './i18n.ts'
import { SAMPLE } from './sample.ts'

export const STEPS = ['idea', 'bought', 'received'] as const
export type Step = (typeof STEPS)[number]

export type Gift = {
  id: string
  name: string
  step: Step
  price?: number
  link?: string
  /** a shop or market, where there is no link */
  place?: string
  /** made by hand: same steps as a bought gift, but "bought" reads "Crafted" */
  craft?: boolean
  note?: string
  /** while on the way: anything about the parcel, like the tracking code or where to pick it up */
  parcelNote?: string
}

/** Where the gift comes from. */
export type Source = 'link' | 'place' | 'craft'
export const sourceOf = (gift?: Partial<Gift>): Source => (gift?.craft ? 'craft' : gift?.place ? 'place' : 'link')

/** The step a tap moves to; the end has no next step. */
export const nextStep = (gift: Pick<Gift, 'step'>): Step | undefined => STEPS[STEPS.indexOf(gift.step) + 1]

/** Word for a step in the current language; for a handmade gift "bought" reads "Crafted". */
export const stepWord = (t: Dict, step: Step, craft?: boolean) =>
  craft && step === 'bought' ? t.stepCrafted : { idea: t.stepIdea, bought: t.stepBought, received: t.stepReceived }[step]

export type Person = { id: string; name: string; photo?: string; gifts: Gift[] }

const KEY = 'christmas-list:v1'

export function load(): Person[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    // shortcut: an empty list shows the dummy people; remove src/lib/sample.ts use once real data is in
    return Array.isArray(data) && data.length ? data : SAMPLE
  } catch {
    return []
  }
}

export function save(people: Person[]) {
  localStorage.setItem(KEY, JSON.stringify(people))
}

/** A picked image as a small square JPEG data URL (center crop, 256px), so many fit in localStorage. */
export async function toPhoto(file: File): Promise<string> {
  const image = await createImageBitmap(file)
  const side = Math.min(image.width, image.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  canvas.getContext('2d')!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 256, 256)
  image.close()
  return canvas.toDataURL('image/jpeg', 0.82)
}

/** Only our own JPEG data URLs are shown, whatever ends up in storage. */
export const isPhoto = (src?: string): src is string => !!src?.startsWith('data:image/jpeg;base64,')

/** "1 290,50" → 1290.5; empty or not a positive number → undefined */
export function parsePrice(text: string): number | undefined {
  const n = Number(text.replace(/\s/g, '').replace(',', '.'))
  return text.trim() && Number.isFinite(n) && n >= 0 ? n : undefined
}

/** Only http(s) links are kept, so a stored link can never run script. */
export function cleanLink(text: string): string | undefined {
  const raw = text.trim()
  if (!raw) return undefined
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined
  } catch {
    return undefined
  }
}

/** planned = every priced gift; spent = priced gifts already bought or received */
export function totals(gifts: Gift[]) {
  let planned = 0
  let spent = 0
  let received = 0
  for (const g of gifts) {
    planned += g.price ?? 0
    if (g.step !== 'idea') spent += g.price ?? 0
    if (g.step === 'received') received++
  }
  return { planned, spent, received, count: gifts.length }
}

/** How far a person is: none (no gifts), else the step their least advanced gift is in. */
export function personStep(gifts: Gift[]): Step | 'none' {
  if (!gifts.length) return 'none'
  return STEPS[Math.min(...gifts.map((g) => STEPS.indexOf(g.step)))]
}

export const kc = (n: number) =>
  new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 }).format(n)

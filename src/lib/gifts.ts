import type { Dict } from './i18n.ts'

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

/** face: the drawn face picked for someone without a photo; unset, it comes from the id */
// done is set by hand: a cheap first gift bought must not mark someone as sorted
export type Person = { id: string; name: string; photo?: string; face?: number; gifts: Gift[]; done?: boolean }

const KEY = 'christmas-list:v1'

const SAMPLE_IDS = new Set(['mama', 'tata', 'ondra', 'babi', 'klara', 'petr', 'eliska', 'jirka', 'lucka'])

export function load(): Person[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    // early versions saved a dummy list (these fixed ids) on first open; real people get random ids, so drop just those
    return Array.isArray(data) ? data.filter((p: Person) => !SAMPLE_IDS.has(p.id)) : []
  } catch {
    return []
  }
}

// photos live in IndexedDB: localStorage holds ~5 MB and five 960px photos filled it, so saving threw and the app went white
const DB = 'christmas-list'
let photosReady = false
let savedPhotos = ''

function photoStore(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1)
    open.onupgradeneeded = () => open.result.createObjectStore('photos')
    open.onsuccess = () => resolve(open.result.transaction('photos', mode).objectStore('photos'))
    open.onerror = () => reject(open.error)
  })
}

/** Everyone's photos by person id. Until they are read, save() keeps photos in localStorage and never writes IndexedDB. */
export async function loadPhotos(): Promise<Record<string, string>> {
  try {
    const store = await photoStore('readonly')
    const photos = await new Promise<Record<string, string>>((resolve, reject) => {
      const get = store.get('all')
      get.onsuccess = () => resolve(get.result ?? {})
      get.onerror = () => reject(get.error)
    })
    savedPhotos = JSON.stringify(photos)
    photosReady = true
    return photos
  } catch (error) {
    console.error('Could not read photos', error)
    return {}
  }
}

let latest = 0
const writeList = (people: Person[], keepPhotos: boolean) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(keepPhotos ? people : people.map(({ photo: _, ...rest }) => rest)))
  } catch (error) {
    console.error('Could not save the list', error)
  }
}

export function save(people: Person[]) {
  const call = ++latest
  if (!photosReady) return writeList(people, true)
  const photos = Object.fromEntries(people.filter((p) => isPhoto(p.photo)).map((p) => [p.id, p.photo]))
  const json = JSON.stringify(photos)
  if (json === savedPhotos) return writeList(people, false)
  // the list drops its photos only once IndexedDB has them, so a failed write loses nothing
  photoStore('readwrite')
    .then((store) => new Promise<void>((resolve, reject) => {
      store.put(photos, 'all')
      store.transaction.oncomplete = () => resolve()
      store.transaction.onerror = () => reject(store.transaction.error)
    }))
    .then(() => {
      savedPhotos = json
      if (call === latest) writeList(people, false)
    })
    .catch((error) => {
      console.error('Could not save photos', error)
      if (call === latest) writeList(people, true)
    })
}

// sharp enough for the full-width hero on a 3x phone
const PHOTO_SIZE = 960

/** The square of the source picked in the crop step, in source pixels. */
export type Crop = { x: number; y: number; side: number }

/** A picked image as a square JPEG data URL (the given crop, else the centre), never upscaled past the source. */
export async function toPhoto(file: File, crop?: Crop): Promise<string> {
  const image = await createImageBitmap(file)
  const side = crop?.side ?? Math.min(image.width, image.height)
  const x = crop?.x ?? (image.width - side) / 2
  const y = crop?.y ?? (image.height - side) / 2
  const size = Math.round(Math.min(PHOTO_SIZE, side))
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, x, y, side, side, 0, 0, size, size)
  image.close()
  return canvas.toDataURL('image/jpeg', 0.85)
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

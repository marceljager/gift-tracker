import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { BoxDoodle, BulbDoodle, GiftIconDoodle, PersonPlusDoodle, ScissorsDoodle, FaceDoodle, FACE_ORDER, faceOf, GiftDoodle, Sparkle, SnowDoodle, TruckDoodle } from '@/components/naive'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CalendarDoodle as Calendar, PhoneDoodle, PiggyDoodle } from '@/components/naive'
import { ArrowLeftDoodle as ArrowLeft, ArrowRightDoodle as ArrowRight, CameraDoodle as Camera, CheckDoodle as Check, GlobeDoodle as Globe, PinDoodle as MapPin, PlusDoodle as Plus, ScissorsDoodle as Scissors, TrashDoodle as Trash2 } from '@/components/naive'
import { AnimatePresence, motion } from 'motion/react'
import { STEP_ICON } from '@/components/person-card'
import { PhotoCrop } from '@/components/photo-crop'
import { Avatar } from '@/components/packages'
import { countdownDate, toDay, usePrices, type Settings, type Theme } from '@/lib/settings'
import { DICTS, LANGS, useT, type Dict } from '@/lib/i18n'
import { cleanLink, isPhoto, parsePrice, sourceOf, STEPS, stepWord, toPhoto, type Gift, type Person, type Source, type Step } from '@/lib/gifts'

const field = 'h-14 rounded-[28px] border-[1.5px] border-dotted border-ink bg-transparent px-6 text-base font-medium shadow-none md:text-base' // 16px keeps iOS from zooming in
const action = 'capsule h-14 px-6'

function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  hideTitle,
}: {
  open: boolean
  onClose: () => void
  title: string
  description: string
  children: ReactNode
  hideTitle?: boolean
}) {
  return (
    // repositionInputs off: a field focused early opens the keyboard while the drawer is still sliding in, and vaul then
    // sizes the drawer to the gap between its half-risen top and the keyboard, leaving a few pixels; iOS keeps the field in view itself
    <Drawer open={open} onOpenChange={(o) => !o && onClose()} repositionInputs={false}>
      <DrawerContent className="mx-auto data-[vaul-drawer-direction=bottom]:max-h-[95dvh] outline-none max-w-xl border-0 bg-panel data-[vaul-drawer-direction=bottom]:inset-x-2 data-[vaul-drawer-direction=bottom]:rounded-t-[40px] data-[vaul-drawer-direction=bottom]:border-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DrawerHeader className={`px-6 pt-6 text-left ${hideTitle ? 'sr-only' : 'pb-6'} group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left`}>
          <div className="flex items-start justify-between gap-4">
            <DrawerTitle className="display text-[2.5rem] leading-none text-title">{title}</DrawerTitle>
            <span aria-hidden className="rough-sm flex shrink-0 items-start gap-1 text-ink/35">
              <SnowDoodle className="size-6 -rotate-12" />
              <Sparkle className="mt-4 size-4" />
            </span>
          </div>
          <DrawerDescription className="sr-only">{description}</DrawerDescription>
        </DrawerHeader>
        <div className="scroll-fade overflow-y-auto px-6">{children}</div>
      </DrawerContent>
    </Drawer>
  )
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-base font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

const SOURCES: { value: Source; label: keyof Dict; Icon: typeof Globe }[] = [
  { value: 'link', label: 'online', Icon: Globe },
  { value: 'place', label: 'aShop', Icon: MapPin },
  { value: 'craft', label: 'makeIt', Icon: Scissors },
]

type SourceValue = { kind: Source; link: string; place: string }

/** Where the gift comes from: a link, a place, or my own hands. A segmented track, so it never reads like the status row. */
function SourcePicker({ value, onChange }: { value: SourceValue; onChange: (value: SourceValue) => void }) {
  const t = useT()
  return (
    <div role="radiogroup" aria-label={t.whereFromAria} className="grid grid-cols-3 gap-1 rounded-full bg-ink/6 p-1 [corner-shape:squircle]">
      {SOURCES.map(({ value: kind, label, Icon }) => (
        <button
          key={kind}
          type="button"
          role="radio"
          aria-checked={value.kind === kind}
          onClick={() => onChange({ ...value, kind })}
          className={`capsule h-11 min-w-0 gap-1.5 px-2 text-sm ${value.kind === kind ? 'bg-panel text-ink shadow-sm' : 'text-muted-foreground hover:text-ink'}`}
        >
          <Icon aria-hidden className="size-4 shrink-0" /> <span className="truncate">{t[label] as string}</span>
        </button>
      ))}
    </div>
  )
}

/** The field the source asks for, with the price beside it (passed as children), and any errors under both. */
function SourceRow({ value, onChange, linkError, priceError, children }: { value: SourceValue; onChange: (value: SourceValue) => void; linkError?: string; priceError?: string; children?: ReactNode }) {
  const t = useT()
  return (
    <>
      <div className="flex gap-2">
        {value.kind === 'link' && (
          <Input id="gift-link" aria-label={t.link} value={value.link} onChange={(e) => onChange({ ...value, link: e.target.value })} inputMode="url" autoCapitalize="none" autoCorrect="off" placeholder={t.pasteLink} aria-invalid={!!linkError} aria-describedby={linkError && 'gift-link-error'} className={`${field} min-w-0 flex-1 px-5`} autoComplete="off" />
        )}
        {value.kind === 'place' && (
          <Input id="gift-place" aria-label={t.place} value={value.place} onChange={(e) => onChange({ ...value, place: e.target.value })} placeholder={t.placeExample} className={`${field} min-w-0 flex-1 px-5`} autoComplete="off" />
        )}
        {value.kind === 'craft' && <p className="flex min-w-0 flex-1 items-center px-2 text-sm leading-snug text-muted-foreground">{t.craftHint}</p>}
        {children}
      </div>
      {(linkError || priceError) && (
        <div className="-mt-2 flex flex-col gap-1 px-2 text-sm text-destructive">
          {linkError && <p id="gift-link-error" role="alert">{linkError}</p>}
          {priceError && <p id="gift-price-error" role="alert">{priceError}</p>}
        </div>
      )}
    </>
  )
}

/** A short price field with the currency inside it. */
const priceClass = `${field} w-full pr-11 pl-5 tabular-nums`
function PriceBox({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-28 shrink-0">
      {children}
      <span aria-hidden className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-muted-foreground">Kč</span>
    </div>
  )
}

/** Idea → bought → received as a stepper on a line: progress, not one more row of pills. */
function StepPicker({ value, craft, onChange }: { value: Step; craft: boolean; onChange: (step: Step) => void }) {
  const t = useT()
  const at = STEPS.indexOf(value)
  return (
    <div role="radiogroup" aria-label={t.stepAria} className="relative grid grid-cols-3">
      <span aria-hidden className="absolute top-[21px] right-[16.67%] left-[16.67%] border-t-2 border-dotted border-ink/30" />
      <span aria-hidden className="absolute top-[21px] left-[16.67%] border-t-2 border-ink transition-[width] duration-200" style={{ width: `${at * 33.33}%` }} />
      {STEPS.map((s, i) => {
        const Icon = STEP_ICON[s]
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={s === value}
            onClick={() => onChange(s)}
            className="relative flex flex-col items-center gap-1.5 text-sm font-medium outline-none"
          >
            <span className={`grid size-11 place-items-center rounded-full transition-colors duration-150 ${s === value ? 'bg-orange text-paper' : i < at ? 'bg-ink text-paper' : 'dotted bg-panel text-muted-foreground'}`}>
              <Icon aria-hidden className="size-5" />
            </span>
            <span className={s === value ? '' : 'text-muted-foreground'}>{stepWord(t, s, craft)}</span>
          </button>
        )
      })}
    </div>
  )
}

/** The stored fields for a source choice; a bad link comes back as an error instead. */
function readSource(t: Dict, value: SourceValue): { fields: Pick<Gift, 'link' | 'place' | 'craft'>; error?: string } {
  if (value.kind === 'craft') return { fields: { craft: true } }
  if (value.kind === 'place') return { fields: { place: value.place.trim() || undefined } }
  const link = cleanLink(value.link)
  return value.link.trim() && !link
    ? { fields: {}, error: t.badLink }
    : { fields: { link } }
}

function GiftForm({
  gift,
  onSave,
  onDelete,
}: {
  gift?: Gift
  onSave: (gift: Omit<Gift, 'id'>) => void
  onDelete: () => void
}) {
  const t = useT()
  const prices = usePrices()
  const [step, setStep] = useState<Step>(gift?.step ?? 'idea')
  const [errors, setErrors] = useState<{ price?: string; link?: string }>({})
  const [source, setSource] = useState<SourceValue>({ kind: sourceOf(gift), link: gift?.link ?? '', place: gift?.place ?? '' })
  const craft = source.kind === 'craft'

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? '').trim()
    const price = parsePrice(text('price'))
    const where = readSource(t, source)
    const bad = {
      price: text('price') && price == null ? t.badPrice : undefined,
      link: where.error,
    }
    setErrors(bad)
    if (bad.price || bad.link || !text('name')) return
    // a handmade gift has no "on the way": a bought one counts as not made yet
    // with prices hidden there is no field, so the gift keeps the price it had
    onSave({ name: text('name'), step, price: prices ? price : gift?.price, ...where.fields, note: text('note') || undefined })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 pb-1">
      <Input id="gift-name" name="name" aria-label={t.gift} required defaultValue={gift?.name} placeholder={t.giftExample} className={`${field} h-16 text-xl md:text-xl`} autoComplete="off" enterKeyHint="done" />

      <SourcePicker value={source} onChange={setSource} />
      <SourceRow value={source} onChange={setSource} linkError={errors.link} priceError={errors.price}>
        {prices && (
          <PriceBox>
            <Input id="gift-price" name="price" aria-label={t.price} inputMode="decimal" defaultValue={gift?.price} placeholder="0" aria-invalid={!!errors.price} aria-describedby={errors.price && 'gift-price-error'} className={priceClass} autoComplete="off" />
          </PriceBox>
        )}
      </SourceRow>

      <Textarea id="gift-note" name="note" aria-label={t.note} rows={2} defaultValue={gift?.note} placeholder={t.noteExample} className="resize-none rounded-[28px] border-[1.5px] border-dotted border-ink bg-transparent px-6 py-4 text-base font-medium shadow-none md:text-base" />

      <div className="py-2">
        <StepPicker value={step} craft={craft} onChange={setStep} />
      </div>

      <div className="flex gap-3 pt-1">
        {gift && (
          <button
            type="button"
            aria-label={t.deleteGift}
            className="dotted grid size-14 shrink-0 place-items-center rounded-full transition-colors duration-100 hover:bg-canvas"
            onClick={onDelete}
          >
            <Trash2 className="size-5" />
          </button>
        )}
        <button type="submit" className={`${action} flex-1 pop bg-orange text-paper`}>
          <Check className="size-5" /> {gift ? t.saveGift : t.addGift}
        </button>
      </div>
    </form>
  )
}

export type GiftSheetState = { open: boolean; personId: string; personName: string; gift?: Gift; nonce: number }

export function GiftSheet({
  state,
  onClose,
  onSave,
  onDelete,
}: {
  state: GiftSheetState
  onClose: () => void
  onSave: (gift: Omit<Gift, 'id'>) => void
  onDelete: () => void
}) {
  const t = useT()
  return state.gift ? (
    <Sheet open={state.open} onClose={onClose} title={t.editGift} description={t.editGiftDescription}>
      <GiftForm key={state.nonce} gift={state.gift} onSave={onSave} onDelete={onDelete} />
    </Sheet>
  ) : (
    <Sheet open={state.open} onClose={onClose} title={t.addGiftFor(state.personName)} description={t.addGiftDescription} hideTitle>
      <AddGiftFlow key={state.nonce} person={state.personName} onSave={onSave} onClose={onClose} />
    </Sheet>
  )
}

/** The nav's plus: first what to add; a gift then asks who it is for, and hands over to that person's add-gift steps. */
export function AddChooser({
  open,
  people,
  onClose,
  onGift,
  onPerson,
}: {
  open: boolean
  people: Person[]
  onClose: () => void
  onGift: (person: Person) => void
  onPerson: () => void
}) {
  const t = useT()
  const [picking, setPicking] = useState(false)
  // every opening starts at the first question
  useEffect(() => {
    if (open) setPicking(false)
  }, [open])
  const tile = 'flex h-36 flex-col items-center justify-center gap-3 rounded-[28px] bg-ink/6 text-lg font-medium transition-colors duration-100 hover:bg-ink/10 outline-none focus-visible:ring-2 focus-visible:ring-ink'
  return (
    <Sheet open={open} onClose={onClose} title={picking ? t.whoIsItFor : t.addWhat} description={t.addSomething} hideTitle>
      {/* the same cross-fade between screens as the add flows */}
      <Wizard step={picking ? 1 : 0} count={2} onBack={() => setPicking(false)} noDots>
        {picking ? (
          <div className="flex flex-col gap-6">
            <h2 className={heading}>{t.whoIsItFor}</h2>
            {/* faces in a grid, like the home tiles: quicker to spot someone than in a list of names */}
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {people.map((person) => (
                <li key={person.id}>
                  <button type="button" onClick={() => onGift(person)} className="group flex w-full flex-col items-center gap-2 rounded-[24px] p-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-ink">
                    <Avatar person={person} className="aspect-square w-full rounded-[20px] transition-transform duration-150 group-hover:scale-[1.03]" />
                    <span className="w-full truncate text-base font-medium">{person.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <h2 className={heading}>{t.addWhat}</h2>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setPicking(true)} className={tile}>
                <GiftIconDoodle className="size-9" /> {t.aGift}
              </button>
              <button type="button" onClick={onPerson} className={tile}>
                <PersonPlusDoodle className="size-9" /> {t.aPerson}
              </button>
            </div>
          </div>
        )}
      </Wizard>
    </Sheet>
  )
}

export type PersonSheetState = { open: boolean; id?: string; name?: string; photo?: string; face?: number; nonce: number }

export function PersonSheet({
  state,
  onClose,
  onSave,
}: {
  state: PersonSheetState
  onClose: () => void
  onSave: (name: string, photo?: string, idea?: string, face?: number) => void
}) {
  const t = useT()
  return state.id ? (
    <Sheet open={state.open} onClose={onClose} title={t.editPerson} description={t.editPersonDescription}>
      <PersonForm key={state.nonce} state={state} onSave={onSave} />
    </Sheet>
  ) : (
    <Sheet open={state.open} onClose={onClose} title={t.addPersonTitle} description={t.addPersonDescription} hideTitle>
      <AddPersonFlow key={state.nonce} onSave={onSave} onClose={onClose} />
    </Sheet>
  )
}

const STEP_COUNT = 3

/** Shared frame for the add flows: back arrow on top, one screen at a time, step dots under it. */
function Wizard({ step, count, onBack, noDots, children }: { step: number; count: number; onBack: () => void; noDots?: boolean; children: ReactNode }) {
  const t = useT()
  // the sheet grows and shrinks with each step instead of jumping
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')
  useLayoutEffect(() => {
    const el = inner.current!
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    // the -mx-2 -mt-2/p-2 pair keeps focus rings from being clipped by the height animation (no bottom bleed: it made the drawer scroll by 8px)
    <motion.div
      animate={{ height }}
      initial={false}
      transition={{ type: 'spring', stiffness: 700, damping: 30, mass: 0.6 }}
      className="-mx-2 -mt-2 overflow-hidden"
    >
    <div ref={inner} className="relative flex flex-col gap-6 p-2 pt-4 pb-1">
      {step > 0 && step < count && (
        <button type="button" onClick={onBack} aria-label={t.back} className="-mb-2 -ml-2 grid size-11 place-items-center rounded-full hover:bg-canvas">
          <ArrowLeft className="size-5" />
        </button>
      )}
      {/* a cross-fade, no slide: the old step fades out in place while the new one fades in, so there is never a blank frame */}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={step}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.22, delay: 0.06, ease: 'easeOut' } }}
          exit={{ opacity: 0, transition: { duration: 0.14, ease: 'easeOut' } }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
      {step < count && !noDots && (
        <ol aria-label={t.stepOf(step + 1, count)} className="flex justify-center gap-2 pb-1">
          {Array.from({ length: count }, (_, i) => (
            <li
              key={i}
              aria-current={i === step ? 'step' : undefined}
              className={`size-2 rounded-full transition-colors duration-300 ${i === step ? 'bg-ink' : i < step ? 'bg-ink/40' : 'bg-ink/15'}`}
            />
          ))}
        </ol>
      )}
    </div>
    </motion.div>
  )
}

const heading = 'display text-[2.5rem] leading-[0.95] text-title'

type Choice = { step: Step; label: keyof Dict; hint: keyof Dict; Icon: typeof BulbDoodle }
const CHOICES: Choice[] = [
  { step: 'idea', label: 'justAnIdea', hint: 'hintStillToBuy', Icon: BulbDoodle },
  { step: 'bought', label: 'stepBought', hint: 'hintOnTheWay', Icon: TruckDoodle },
  { step: 'received', label: 'alreadyHome', hint: 'readyToWrap', Icon: BoxDoodle },
]
// handmade gifts take the same steps; only the middle one reads "Crafted"
const CRAFT_CHOICES: Choice[] = [
  { step: 'idea', label: 'justAnIdea', hint: 'stillToMake', Icon: BulbDoodle },
  { step: 'bought', label: 'stepCrafted', hint: 'madeIt', Icon: ScissorsDoodle },
  { step: 'received', label: 'alreadyHome', hint: 'readyToWrap', Icon: BoxDoodle },
]

/** Adding a gift, one question per screen: what, the details, how far along. */
function AddGiftFlow({ person, onSave, onClose }: { person: string; onSave: (gift: Omit<Gift, 'id'>) => void; onClose: () => void }) {
  const t = useT()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const prices = usePrices()
  const [details, setDetails] = useState({ price: '', note: '' })
  const [source, setSource] = useState<SourceValue>({ kind: 'link', link: '', place: '' })
  const [errors, setErrors] = useState<{ price?: string; link?: string }>({})
  const [saved, setSaved] = useState<Step>('idea')
  const what = name.trim()
  const price = parsePrice(details.price)
  const choices = source.kind === 'craft' ? CRAFT_CHOICES : CHOICES

  const checkDetails = () => {
    const bad = {
      price: details.price.trim() && price == null ? t.badPrice : undefined,
      link: readSource(t, source).error,
    }
    setErrors(bad)
    if (!bad.price && !bad.link) setStep(2)
  }
  const finish = (gift: Step) => {
    onSave({ name: what, step: gift, price, ...readSource(t, source).fields, note: details.note.trim() || undefined })
    setSaved(gift)
    setStep(3)
  }
  const again = () => {
    setName('')
    setDetails({ price: '', note: '' })
    setSource({ kind: 'link', link: '', place: '' })
    setErrors({})
    setStep(0)
  }

  return (
    <Wizard step={step} count={3} onBack={() => setStep(step - 1)}>
      {step === 0 && (
        <form
          className="flex flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault()
            if (what) setStep(1)
          }}
        >
          <div className="flex flex-col gap-3">
            <GiftDoodle className="rough size-16 -rotate-6 text-ink" />
            <div>
              <h2 className={heading}>{t.whatsTheIdea}</h2>
              <p className="mt-2 truncate text-muted-foreground">{t.aGiftFor(person)}</p>
            </div>
          </div>
          <Input
            id="gift-name"
            aria-label={t.gift}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder={t.giftExample}
            className={field}
            autoComplete="off"
            enterKeyHint="next"
          />
          <button type="submit" disabled={!what} className={`${action} pop bg-orange text-paper disabled:opacity-40`}>
            {t.next} <ArrowRight className="size-5" />
          </button>
        </form>
      )}

      {step === 1 && (
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            checkDetails()
          }}
        >
          <div>
            <h2 className={heading}>{t.anyDetails}</h2>
            <p className="mt-2 text-muted-foreground">{t.allOptional}</p>
          </div>
          <SourcePicker value={source} onChange={setSource} />
          <SourceRow value={source} onChange={setSource} linkError={errors.link} priceError={errors.price}>
            {prices && (
              <PriceBox>
                <Input id="gift-price" aria-label={t.price} value={details.price} onChange={(e) => setDetails({ ...details, price: e.target.value })} inputMode="decimal" placeholder="0" aria-invalid={!!errors.price} aria-describedby={errors.price && 'gift-price-error'} className={priceClass} autoComplete="off" />
              </PriceBox>
            )}
          </SourceRow>
          <Textarea id="gift-note" aria-label={t.note} value={details.note} onChange={(e) => setDetails({ ...details, note: e.target.value })} rows={2} placeholder={t.noteExample} className="resize-none rounded-[28px] border-[1.5px] border-dotted border-ink bg-transparent px-6 py-4 text-base font-medium shadow-none md:text-base" />
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(2)} className={`${action} dotted flex-1 hover:bg-canvas`}>
              {t.skip}
            </button>
            <button type="submit" className={`${action} flex-1 pop bg-orange text-paper`}>
              {t.next} <ArrowRight className="size-5" />
            </button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-5">
          <div>
            <h2 className={heading}>{t.gotItYet}</h2>
            <p className="mt-2 truncate text-muted-foreground">{t.tapToAdd(what)}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {choices.map(({ step: s, label, hint, Icon }) => (
              <li key={s}>
                <button type="button" onClick={() => finish(s)} className="dotted flex w-full items-center gap-4 rounded-[28px] px-5 py-4 text-left transition-colors duration-100 hover:bg-canvas">
                  <Icon className="rough-sm size-8 shrink-0" />
                  <span className="flex flex-col">
                    <span className="font-medium">{t[label] as string}</span>
                    <span className="text-sm text-muted-foreground">{t[hint] as string}</span>
                  </span>
                  <ArrowRight className="ml-auto size-5 shrink-0 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col items-center gap-6 pt-2 text-center">
          <div className="relative">
            <GiftDoodle className="rough size-32 -rotate-6 text-ink" />
            <Sparkle className="rough-sm absolute -top-2 -left-6 size-6 text-ink/50" />
            <SnowDoodle className="rough-sm absolute top-4 -right-7 size-7 rotate-12 text-ink/40" />
          </div>
          <div role="status" className="min-w-0 max-w-full">
            <h2 className={`${heading} text-balance`}>{t.addedFor(person)}</h2>
            <p className="mt-2 truncate text-muted-foreground">
              {what} · {t[choices.find((c) => c.step === saved)!.hint] as string}
            </p>
          </div>
          <div className="flex w-full gap-3">
            <button type="button" onClick={again} className={`${action} dotted flex-1 hover:bg-canvas`}>
              <Plus className="size-5" /> {t.anotherIdea}
            </button>
            <button type="button" onClick={onClose} className={`${action} flex-1 pop bg-orange text-paper`}>
              {t.done}
            </button>
          </div>
        </div>
      )}
    </Wizard>
  )
}

/** Adding a person is a short personal sequence: name, face, first idea, one screen each. */
function AddPersonFlow({ onSave, onClose }: { onSave: (name: string, photo?: string, idea?: string, face?: number) => void; onClose: () => void }) {
  const t = useT()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState<string>()
  const [cropping, setCropping] = useState(false)
  const [face, setFace] = useState<number>()
  const [idea, setIdea] = useState('')
  const who = name.trim()
  // the wizard shows the face the name picks until one is chosen; saving keeps exactly the one shown
  const shownFace = face ?? faceOf(who)

  const finish = (withIdea: boolean) => {
    onSave(who, photo, withIdea ? idea.trim() || undefined : undefined, isPhoto(photo) ? undefined : shownFace)
    setStep(STEP_COUNT)
  }
  const again = () => {
    setName('')
    setPhoto(undefined)
    setFace(undefined)
    setIdea('')
    setStep(0)
  }

  return (
    <Wizard step={step} count={STEP_COUNT} onBack={() => setStep(step - 1)}>
          {step === 0 && (
            <form
              className="flex flex-col gap-6"
              onSubmit={(event) => {
                event.preventDefault()
                if (who) setStep(1)
              }}
            >
              <div className="flex flex-col gap-3">
                <FaceDoodle seed="who" aria-hidden className="rough size-16 -rotate-6 text-ink" />
                <h2 className="display text-[2.5rem] leading-[0.95] text-title">{t.whosItFor}</h2>
              </div>
              <Input
                id="person-name"
                aria-label={t.theirName}
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                placeholder={t.theirNameExample}
                className={field}
                autoComplete="off"
                enterKeyHint="next"
              />
              <button type="submit" disabled={!who} className={`${action} pop bg-orange text-paper disabled:opacity-40`}>
                {t.next} <ArrowRight className="size-5" />
              </button>
            </form>
          )}

          {step === 1 && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="display text-[2.5rem] leading-[0.95] text-title">{t.howTheyLook}</h2>
                <p className="mt-2 truncate text-muted-foreground">{t.easyToSpot(who)}</p>
              </div>
              {cropping ? null : isPhoto(photo) ? (
                <img src={photo} alt="" className="mx-auto size-36 rounded-[36px] object-cover" />
              ) : (
                <FaceDoodle seed={who} face={shownFace} className="rough mx-auto size-36 text-ink" />
              )}
              <AvatarPicker
                onCropping={setCropping}
                seed={who}
                face={shownFace}
                photo={photo}
                onFace={(n) => {
                  setFace(n)
                  setPhoto(undefined)
                }}
                onPhoto={setPhoto}
              />
              {!cropping && (
                <button type="button" onClick={() => setStep(2)} className={`${action} pop bg-orange text-paper`}>
                  {t.next} <ArrowRight className="size-5" />
                </button>
              )}
            </div>
          )}

          {step === 2 && (
            <form
              className="flex flex-col gap-6"
              onSubmit={(event) => {
                event.preventDefault()
                finish(true)
              }}
            >
              <div className="flex flex-col gap-3">
                <GiftDoodle className="rough size-16 rotate-6 text-ink" />
                <div>
                  <h2 className="display text-[2.5rem] leading-[0.95] text-title">{t.aFirstIdea}</h2>
                  <p className="mt-2 truncate text-muted-foreground">{t.anythingTheyEnjoy(who)}</p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Input
                  id="person-idea"
                  aria-label={t.firstGiftIdea}
                  value={idea}
                  onChange={(event) => setIdea(event.target.value)}
                  placeholder={t.ideaExample}
                  className={field}
                  autoComplete="off"
                  enterKeyHint="done"
                />
                <p className="text-sm text-muted-foreground">{t.roughIdea}</p>
              </div>
              <div className="flex flex-col gap-3">
                <button type="submit" disabled={!idea.trim()} className={`${action} min-w-0 pop bg-orange text-paper disabled:opacity-40`}>
                  <Check className="size-5 shrink-0" /> <span className="truncate">{t.addWho(who)}</span>
                </button>
                <button type="button" onClick={() => finish(false)} className={`${action} dotted hover:bg-canvas`}>
                  {t.noIdeaYetAdd(who.split(' ')[0])}
                </button>
              </div>
            </form>
          )}

          {step === STEP_COUNT && (
            <div className="flex flex-col items-center gap-6 pt-2 text-center">
              <div className="relative">
                {isPhoto(photo) ? (
                  <img src={photo} alt="" className="size-32 rounded-[36px] object-cover" />
                ) : (
                  <FaceDoodle seed={who} face={shownFace} className="rough size-32 text-ink" />
                )}
                <Sparkle className="rough-sm absolute -top-2 -left-6 size-6 text-ink/50" />
                <SnowDoodle className="rough-sm absolute -right-7 top-4 size-7 rotate-12 text-ink/40" />
              </div>
              <div role="status">
                <h2 className="display text-[2.5rem] leading-[0.95] text-balance text-title">{t.onTheList(who)}</h2>
                <p className="mt-2 text-muted-foreground">
                  {idea.trim() ? t.firstIdeaIs(idea.trim()) : t.ideasLater}
                </p>
              </div>
              <div className="flex w-full gap-3">
                <button type="button" onClick={again} className={`${action} dotted flex-1 hover:bg-canvas`}>
                  <Plus className="size-5" /> {t.someoneElse}
                </button>
                <button type="button" onClick={onClose} className={`${action} flex-1 pop bg-orange text-paper`}>
                  {t.done}
                </button>
              </div>
            </div>
          )}
    </Wizard>
  )
}

/**
 * How someone looks: upload a photo (the first cell, which then shows it) or pick one of the drawn faces.
 * The chosen cell is ringed; picking a face drops the photo.
 */
function AvatarPicker({
  seed,
  face,
  photo,
  onFace,
  onPhoto,
  onCropping,
}: {
  seed: string
  face: number
  photo?: string
  onFace: (face: number) => void
  onPhoto: (photo: string) => void
  /** while the crop step shows, so a big preview above can step aside */
  onCropping?: (on: boolean) => void
}) {
  const t = useT()
  const [error, setError] = useState<string>()
  const [picked, setPicked] = useState<File>()
  useEffect(() => onCropping?.(!!picked), [picked, onCropping])
  const hasPhoto = isPhoto(photo)
  const cell = (on: boolean) =>
    `relative grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-[16px] transition-colors duration-100 ${
      on ? 'bg-canvas ring-2 ring-orange ring-offset-2 ring-offset-panel' : 'dotted text-ink/40 hover:bg-canvas'
    }`
  if (picked) {
    return (
      <PhotoCrop
        file={picked}
        onCancel={() => setPicked(undefined)}
        onError={() => {
          setPicked(undefined)
          setError(t.badImage)
        }}
        onDone={async (crop) => {
          try {
            onPhoto(await toPhoto(picked, crop))
            setError(undefined)
          } catch {
            setError(t.badImage)
          }
          setPicked(undefined)
        }}
      />
    )
  }
  return (
    <div className="flex flex-col gap-2">
      {/* pt-1: room for the chosen cell's offset ring, which the drawer's scroll area would cut at the top */}
      <div className="grid grid-cols-6 gap-2 pt-1">
        <label className={`${cell(hasPhoto)} has-focus-visible:outline-2 has-focus-visible:outline-ring`}>
          {hasPhoto ? <img src={photo} alt="" className="size-full object-cover" /> : <Camera className="size-5 text-ink" />}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label={hasPhoto ? t.changePhoto : t.addAPhoto}
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) setPicked(file)
            }}
          />
        </label>
        {FACE_ORDER.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onFace(n)}
            aria-pressed={!hasPhoto && face === n}
            aria-label={t.faceOption(n + 1)}
            className={cell(!hasPhoto && face === n)}
          >
            <FaceDoodle seed={seed} face={n} className="rough w-4/5 text-ink" />
          </button>
        ))}
      </div>
      {error && <p role="alert" className="text-destructive">{error}</p>}
    </div>
  )
}

function PersonForm({ state, onSave }: { state: PersonSheetState; onSave: (name: string, photo?: string, idea?: string, face?: number) => void }) {
  const t = useT()
  const [photo, setPhoto] = useState(state.photo)
  const seed = state.id ?? ''
  const [face, setFace] = useState(state.face ?? faceOf(seed))
  return (
    <form
      className="flex flex-col gap-4 pb-1"
      onSubmit={(event) => {
        event.preventDefault()
        const name = String(new FormData(event.currentTarget).get('name') ?? '').trim()
        if (name) onSave(name, photo, undefined, face)
      }}
    >
      <div className="flex flex-col gap-2">
        <AvatarPicker
          seed={seed}
          face={face}
          photo={photo}
          onFace={(n) => {
            setFace(n)
            setPhoto(undefined)
          }}
          onPhoto={setPhoto}
        />
      </div>
      <Field id="person-name" label={t.name}>
        <Input id="person-name" name="name" required defaultValue={state.name} placeholder={t.nameExample} className={field} autoComplete="off" enterKeyHint="done" />
      </Field>
      <button type="submit" className={`${action} pop bg-orange text-paper`}>
        <Check className="size-5" /> {state.id ? t.save : t.addPersonButton}
      </button>
    </form>
  )
}

const THEME_CARDS: { value: Theme; name: keyof Dict; colors: string[] }[] = [
  { value: 'berry', name: 'themeBerry', colors: ['#e2e2df', '#ff385c', '#524ae9'] },
  { value: 'night', name: 'themeNight', colors: ['#121113', '#ff385c', '#524ae9'] },
  { value: 'christmas', name: 'themeChristmas', colors: ['#ffffff', '#226f54', '#da2c38'] },
]

/** The settings page: one section per setting, then where it all lives. Every change applies at once, no save step. */
export function SettingsPanel({ settings, onChange }: { settings: Settings; onChange: (settings: Settings) => void }) {
  const t = useT()
  const pill = (on: boolean) => `capsule h-11 min-w-0 flex-auto gap-2 px-3 ${on ? 'bg-ink text-paper' : 'dotted hover:bg-panel'}`
  return (
    <div className="flex flex-col gap-9">
      <SettingsSection id="settings-language" title={t.language} Icon={Globe}>
        <div role="radiogroup" aria-labelledby="settings-language" className="flex flex-wrap gap-2">
          {LANGS.map((lang) => (
            <button key={lang} type="button" role="radio" aria-checked={settings.lang === lang} lang={lang} onClick={() => onChange({ ...settings, lang })} className={pill(settings.lang === lang)}>
              {DICTS[lang].languageName}
            </button>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection id="settings-theme" title={t.theme} Icon={Sparkle}>
        <div role="radiogroup" aria-labelledby="settings-theme" className="flex flex-wrap gap-2">
          {THEME_CARDS.map(({ value, name, colors }) => (
            <button key={value} type="button" role="radio" aria-checked={settings.theme === value} onClick={() => onChange({ ...settings, theme: value })} className={pill(settings.theme === value)}>
              {/* the theme in one dot: background, then its two accents */}
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-full ring-1 ring-current/25"
                style={{ background: `conic-gradient(${colors[0]} 0 50%, ${colors[1]} 0 75%, ${colors[2]} 0)` }}
              />
              {t[name] as string}
            </button>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection id="settings-prices" title={t.prices} Icon={PiggyDoodle}>
        <div role="radiogroup" aria-labelledby="settings-prices" className="flex flex-wrap gap-2">
          {([true, false] as const).map((on) => (
            <button key={String(on)} type="button" role="radio" aria-checked={settings.prices === on} onClick={() => onChange({ ...settings, prices: on })} className={pill(settings.prices === on)}>
              {on ? t.pricesShow : t.pricesHide}
            </button>
          ))}
        </div>
        {!settings.prices && <p className="text-sm text-muted-foreground">{t.pricesHiddenBody}</p>}
      </SettingsSection>

      <SettingsSection id="settings-countdown" title={t.countDownTo} Icon={Calendar}>
        <Input
          id="countdown"
          type="date"
          aria-labelledby="settings-countdown"
          value={settings.countdown ?? toDay(countdownDate())}
          onChange={(event) => onChange({ ...settings, countdown: event.target.value || undefined })}
          // appearance-none: iOS gives a date field a minimum width of its own and lets it run past its column
          className={`${field} w-full min-w-0 appearance-none tabular-nums [&::-webkit-date-and-time-value]:text-left`}
        />
        {settings.countdown ? (
          <button type="button" onClick={() => onChange({ ...settings, countdown: undefined })} className="self-start py-1 text-muted-foreground underline underline-offset-4 hover:text-ink">
            {t.backToEve}
          </button>
        ) : (
          <p className="text-sm text-muted-foreground">{t.eveUnless}</p>
        )}
      </SettingsSection>

      <aside className="flex gap-4 rounded-[24px] bg-panel card-edge p-5">
        <PhoneDoodle aria-hidden className="mt-0.5 size-6 shrink-0" />
        <div>
          <p className="font-medium">{t.savedOnDevice}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.savedOnDeviceBody}</p>
        </div>
      </aside>
    </div>
  )
}

function SettingsSection({ id, title, Icon, children }: { id: string; title: string; Icon: typeof Globe; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="display flex items-center gap-2 text-2xl leading-none text-title">
        <Icon aria-hidden className="rough-sm size-6 shrink-0" />
        {title}
      </h2>
      {children}
    </section>
  )
}


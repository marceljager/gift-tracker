import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { spring, transition, useShouldReduceMotion, useTempoTransition } from "@animate-ui/react/utils/motion";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/overview";
import { MiniTracker } from "@/components/person-card";
import {
  ArrowUpRightDoodle as ArrowUpRight,
  BagDoodle,
  CheckDoodle,
  FaceDoodle,
  GiftDoodle,
  GlobeDoodle,
  PencilDoodle,
  PinDoodle,
  ScissorsDoodle,
  Sparkle,
  Squiggle,
  TruckDoodle,
} from "@/components/naive";
import { useT } from "@/lib/i18n";
import { usePrices } from "@/lib/settings";
import { isPhoto, kc, stepWord, type Gift, type Person, type Step } from "@/lib/gifts";

export type Parcel = { person: Person; gift: Gift };

/** Bought gifts that still have to arrive. Handmade ones are never in the post. */
export const parcelsOf = (people: Person[]): Parcel[] =>
  people.flatMap((person) =>
    person.gifts
      .filter((gift) => gift.step === "bought" && !gift.craft)
      .map((gift) => ({ person, gift })),
  );

/** Every idea still to buy or make, across everyone. */
export const toBuyOf = (people: Person[]): Parcel[] =>
  people.flatMap((person) =>
    person.gifts.filter((gift) => gift.step === "idea").map((gift) => ({ person, gift })),
  );

/** Who it is for, as on their tile: the photo, or their drawn face on black. */
export function Avatar({ person, className = "size-11 rounded-[14px]" }: { person: Person; className?: string }) {
  return (
    <span aria-hidden className={`relative grid shrink-0 place-items-center overflow-hidden ${isPhoto(person.photo) ? "bg-ink" : "bg-panel card-edge text-ink"} ${className}`}>
      {isPhoto(person.photo) ? (
        <img src={person.photo} alt="" className="size-full object-cover" />
      ) : (
        <FaceDoodle seed={person.id} face={person.face} className="rough size-[80%]" />
      )}
    </span>
  );
}

/** Folds open under a row. Clipped only while it moves, so hover grow and glow inside are never cut once open. */
function Unfold({ id, children }: { id?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      id={id}
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ type: "spring", stiffness: 700, damping: 40 }}
      onAnimationStart={() => setOpen(false)}
      onAnimationComplete={() => setOpen(true)}
      style={{ overflow: open ? "visible" : "hidden" }}
    >
      {children}
    </motion.div>
  );
}

const host = (link: string) => new URL(link).hostname.replace(/^www\./, "");

/**
 * The shopping page: the list of what is still to buy, grouped by where you buy it, and under it (beside it on a wide
 * screen) everything bought that is still on its way. Ticking an item off moves it down into the deliveries.
 */
export function Shopping({
  people,
  onBuy,
  onGot,
  onOpen,
  onNote,
  onStep,
}: {
  people: Person[];
  /** ordered: it becomes a parcel */
  onBuy: (item: Parcel) => void;
  /** bought in the shop: it is home already */
  onGot: (item: Parcel) => void;
  onOpen: (item: Parcel) => void;
  onNote: (parcel: Parcel, note?: string) => void;
  onStep: (parcel: Parcel, step: Step) => void;
}) {
  const t = useT();
  const toBuy = toBuyOf(people);
  const parcels = parcelsOf(people);

  if (!toBuy.length && !parcels.length) {
    const anyGift = people.some((p) => p.gifts.length);
    return anyGift ? (
      // the moment the season's errands are over: the same colour block as a person's "All Home"
      <section
        aria-labelledby="all-home"
        className="relative isolate flex min-h-[22rem] flex-col justify-end gap-3 overflow-hidden rounded-[32px] bg-violet p-6 text-paper md:rounded-[40px] md:p-10"
      >
        <span aria-hidden className="absolute top-6 right-6 -z-10 md:top-10 md:right-10">
          <GiftDoodle className="rough size-32 -rotate-6 animate-float text-paper [--highlight:var(--orange)] motion-reduce:animate-none md:size-44" />
          <Sparkle className="rough absolute -top-2 -left-6 size-6 animate-twinkle text-paper/80 motion-reduce:animate-none" />
        </span>
        <h2 id="all-home" className="display text-[min(4rem,15vw)] leading-[0.94]">
          {t.allHome}
        </h2>
        <p className="max-w-xs">{t.nothingLeft}</p>
      </section>
    ) : (
      <EmptyState Icon={BagDoodle} title={t.nothingToBuyYet} body={t.nothingToBuyYetBody} />
    );
  }

  // grouped the way you walk through a town: each shop, then online, then anywhere; handmade last, it is not shopping
  const groups: { key: string; title: string; Icon: typeof BagDoodle; items: Parcel[] }[] = [];
  const add = (key: string, title: string, Icon: typeof BagDoodle, item: Parcel) => {
    const group = groups.find((g) => g.key === key);
    if (group) group.items.push(item);
    else groups.push({ key, title, Icon, items: [item] });
  };
  for (const item of toBuy.filter((i) => !i.gift.craft && i.gift.place))
    add(`place:${item.gift.place!.trim().toLowerCase()}`, item.gift.place!.trim(), PinDoodle, item);
  for (const item of toBuy.filter((i) => !i.gift.craft && !i.gift.place && i.gift.link))
    add("online", t.online, GlobeDoodle, item);
  for (const item of toBuy.filter((i) => !i.gift.craft && !i.gift.place && !i.gift.link))
    add("anywhere", t.anywhere, BagDoodle, item);
  for (const item of toBuy.filter((i) => i.gift.craft)) add("make", t.stillToMake, ScissorsDoodle, item);

  const panel = "rounded-[32px] bg-panel card-edge p-5 md:rounded-[40px] md:p-8";
  const heading = "display compact-heading flex items-center gap-2 text-title";

  return (
    <LayoutGroup>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <section aria-labelledby="to-buy" className={panel}>
          <h2 id="to-buy" className={heading}>
            <BagDoodle aria-hidden className="rough-sm size-[0.8em] shrink-0" />
            <span className="relative">
              {t.toBuyTitle}
              <Squiggle />
            </span>
          </h2>
          {toBuy.length ? (
            <>
              <div className="mt-2 flex flex-col">
                <AnimatePresence initial={false}>
                {groups.map((group) => (
                  // groups slide up as a bought item leaves them; an emptied shop fades out
                  <motion.section
                    key={group.key}
                    layout="position"
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    aria-label={group.title}
                    className="mt-5"
                  >
                    <h3 className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                      <group.Icon aria-hidden className="size-4 shrink-0" />
                      <span className="truncate">{group.title}</span>
                      <span className="tabular-nums">{group.items.length}</span>
                    </h3>
                    <ul className="mt-2 border-t-[1.5px] border-dotted border-ink">
                      <AnimatePresence mode="popLayout" initial={false}>
                        {group.items.map((item) => (
                          <ShoppingItem
                            key={item.gift.id}
                            item={item}
                            onBuy={() => onBuy(item)}
                            onGot={() => onGot(item)}
                            onOpen={() => onOpen(item)}
                          />
                        ))}
                      </AnimatePresence>
                    </ul>
                  </motion.section>
                ))}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <p className="mt-4 text-muted-foreground">{t.allBought}</p>
          )}
        </section>

        <motion.section layout="position" aria-labelledby="on-the-way" className={panel}>
          <h2 id="on-the-way" className={heading}>
            <TruckDoodle aria-hidden className="rough-sm size-[0.8em] shrink-0" />
            {t.onTheWayTitle}
            {parcels.length > 0 && <span className="text-muted-foreground tabular-nums">{parcels.length}</span>}
          </h2>
          {parcels.length ? (
            <ul className="mt-5 border-t-[1.5px] border-dotted border-ink">
              <AnimatePresence mode="popLayout" initial={false}>
                {parcels.map((parcel) => (
                  <ParcelRow
                    key={parcel.gift.id}
                    parcel={parcel}
                    onNote={(note) => onNote(parcel, note)}
                    onStep={(step) => onStep(parcel, step)}
                  />
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <p className="mt-4 text-muted-foreground">{t.nothingOnTheWayBody}</p>
          )}
        </motion.section>
      </div>
    </LayoutGroup>
  );
}

/** Shared by both lists: the row glides from the shopping list into the deliveries when it is bought. */
function useRowMotion() {
  const move = useTempoTransition(spring.reflow);
  const fade = useTempoTransition(transition.fade);
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { ...move, opacity: fade } },
    // quick: a bought item leaves a ghost behind while its twin glides into the deliveries
    exit: { opacity: 0, transition: { duration: 0.1 } },
    transition: move,
  };
}

/**
 * One line of the shopping list: a tick box first, as on paper, then what and for whom. Ticking asks how it was
 * bought, right on the line: in hand (it is home, the line strikes through and leaves) or ordered (it glides down
 * into the deliveries). Handmade gifts have no shop, so their tick marks them made at once.
 */
const ShoppingItem = ({
  item: { person, gift },
  onBuy,
  onGot,
  onOpen,
  ref,
}: {
  item: Parcel;
  onBuy: () => void;
  onGot: () => void;
  onOpen: () => void;
  ref?: React.Ref<HTMLLIElement>;
}) => {
  const t = useT();
  const prices = usePrices();
  const row = useRowMotion();
  const reduce = useShouldReduceMotion();
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState(false);
  const choices = `how-${gift.id}`;
  // in hand: a beat of the ticked, struck-through line before it leaves, so the tick is felt
  const got = () => {
    setDone(true);
    setAsking(false);
    setTimeout(onGot, reduce ? 0 : 450);
  };
  const ticked = asking || done;
  return (
    <motion.li ref={ref} layoutId={gift.id} {...row} className="border-b-[1.5px] border-dotted border-ink py-2 last:border-b-0">
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          onClick={gift.craft ? onBuy : () => setAsking(!asking)}
          disabled={done}
          aria-label={gift.craft ? t.markAs(gift.name, stepWord(t, "bought", true)) : t.howBought(gift.name)}
          aria-expanded={gift.craft ? undefined : asking}
          aria-controls={gift.craft ? undefined : choices}
          whileTap={reduce ? undefined : { scale: 0.9 }}
          className="group grid size-11 shrink-0 place-items-center rounded-full outline-none"
        >
          <span
            className={`grid size-7 place-items-center rounded-full border-2 border-orange text-paper transition-colors duration-150 group-hover:border-solid group-hover:bg-orange ${
              ticked ? "border-solid bg-orange" : "border-dotted"
            }`}
          >
            <CheckDoodle
              aria-hidden
              className={`size-4 transition-opacity duration-150 group-hover:opacity-100 ${ticked ? "opacity-100" : "opacity-0"}`}
            />
          </span>
        </motion.button>
        <button
          type="button"
          onClick={onOpen}
          className="flex min-h-11 min-w-0 flex-1 flex-col justify-center rounded-[12px] text-left outline-none transition-colors duration-100 hover:text-orange"
        >
          <span
            className={`text-lg leading-snug font-medium wrap-break-word decoration-orange decoration-2 transition-opacity duration-300 ${
              done ? "line-through opacity-50" : ""
            }`}
          >
            {gift.name}
          </span>
          <span className="truncate text-sm text-muted-foreground tabular-nums">
            {[t.forWhom(person.name), prices && gift.price != null && `${kc(gift.price)} Kč`].filter(Boolean).join(" · ")}
          </span>
        </button>
        {gift.link && (
          <a
            href={gift.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.openShop}: ${host(gift.link)}`}
            className="grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-100 hover:bg-canvas hover:text-orange"
          >
            <ArrowUpRight className="size-5" />
          </a>
        )}
        <Avatar person={person} />
      </div>
      <AnimatePresence initial={false}>
        {asking && (
          <Unfold id={choices}>
            {/* two thumb-sized answers under the line: in the shop, or bought online */}
            <div className="flex gap-2 pt-2 pb-1">
              <button
                type="button"
                onClick={got}
                aria-label={t.markGotIt(gift.name)}
                className="capsule pop h-11 flex-1 bg-orange px-3 text-sm text-paper"
              >
                <BagDoodle aria-hidden className="size-4 shrink-0" /> {t.gotItHere}
              </button>
              <button
                type="button"
                onClick={onBuy}
                aria-label={t.markOrdered(gift.name)}
                className="capsule dotted h-11 flex-1 px-3 text-sm hover:bg-canvas"
              >
                <TruckDoodle aria-hidden className="size-4 shrink-0" /> {t.ordered}
              </button>
            </div>
          </Unfold>
        )}
      </AnimatePresence>
    </motion.li>
  );
};

/** One parcel: who and what, an optional note (tracking code, pickup place) and one tap once it is home. */
const ParcelRow = ({
  parcel: { person, gift },
  onNote,
  onStep,
  ref,
}: {
  parcel: Parcel;
  onNote: (note?: string) => void;
  onStep: (step: Step) => void;
  ref?: React.Ref<HTMLLIElement>;
}) => {
  const t = useT();
  const row = useRowMotion();
  const [open, setOpen] = useState(false); // the note stays folded until asked for
  return (
    <motion.li
      ref={ref}
      layoutId={gift.id}
      {...row}
      className="flex flex-col gap-3 border-b-[1.5px] border-dotted border-ink py-4 last:border-b-0"
    >
      <div className="flex items-center gap-3">
        <Avatar person={person} />
        <div className="min-w-0 flex-1">
          <p className="text-lg leading-snug font-medium wrap-break-word">
            {gift.name}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {t.forWhom(person.name)}
            {gift.place && ` · ${gift.place}`}
          </p>
        </div>
        {gift.link && (
          <a
            href={gift.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.openShop}: ${host(gift.link)}`}
            className="grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-100 hover:bg-canvas hover:text-orange"
          >
            <ArrowUpRight className="size-5" />
          </a>
        )}
        <MiniTracker gift={gift} onStep={onStep} />
      </div>
      {gift.parcelNote && !open && (
        <p className="line-clamp-2 rounded-[16px] bg-canvas/70 px-3 py-2 text-sm whitespace-pre-line">
          {gift.parcelNote}
        </p>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 700, damping: 40 }}
            className="-m-1 overflow-hidden p-1"
          >
            <Textarea
              aria-label={t.note}
              value={gift.parcelNote ?? ""}
              onChange={(e) => onNote(e.target.value || undefined)}
              rows={3}
              placeholder={t.parcelNoteExample}
              className="resize-none rounded-[20px] border-[1.5px] border-dotted border-ink bg-transparent px-4 py-3 text-base font-medium shadow-none md:text-base"
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={`capsule h-11 px-4 text-sm ${open ? "bg-ink text-paper" : "dotted hover:bg-canvas"}`}
        >
          <PencilDoodle className="size-4" /> {gift.parcelNote ? t.note : t.addNote}
        </button>
      </div>
    </motion.li>
  );
};

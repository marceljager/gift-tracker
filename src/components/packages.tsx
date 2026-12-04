import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowUpRightDoodle as ArrowUpRight,
  BoxDoodle,
  FaceDoodle,
  PencilDoodle,
  TruckDoodle,
} from "@/components/naive";
import { useT } from "@/lib/i18n";
import { isPhoto, type Gift, type Person } from "@/lib/gifts";

export type Parcel = { person: Person; gift: Gift };

/** Bought gifts that still have to arrive. Handmade ones are never in the post. */
export const parcelsOf = (people: Person[]): Parcel[] =>
  people.flatMap((person) =>
    person.gifts
      .filter((gift) => gift.step === "bought" && !gift.craft)
      .map((gift) => ({ person, gift })),
  );

/** Everything on the way: one optional note (tracking code, pickup place) and one tap once it is home. */
export function Packages({
  parcels,
  onNote,
  onDelivered,
}: {
  parcels: Parcel[];
  onNote: (parcel: Parcel, note?: string) => void;
  onDelivered: (parcel: Parcel) => void;
}) {
  const t = useT();
  if (!parcels.length)
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <TruckDoodle aria-hidden className="rough size-20 text-ink" />
        <p className="font-medium">{t.nothingOnTheWay}</p>
        <p className="max-w-xs text-muted-foreground">{t.nothingOnTheWayBody}</p>
      </div>
    );
  return (
    <ul className="flex flex-col gap-3">
      <AnimatePresence initial={false}>
        {parcels.map((parcel) => (
          <motion.li
            key={parcel.gift.id}
            layout
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
          >
            <ParcelCard
              parcel={parcel}
              onNote={(note) => onNote(parcel, note)}
              onDelivered={() => onDelivered(parcel)}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

// 40px capsules (radius 20) inside 16px of padding: the card is 20 + 16 = 36, and the avatar in its corner is 20
function ParcelCard({
  parcel: { person, gift },
  onNote,
  onDelivered,
}: {
  parcel: Parcel;
  onNote: (note?: string) => void;
  onDelivered: () => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false); // the note stays folded until asked for
  const id = `parcel-${gift.id}`;
  return (
    <div className="flex flex-col gap-4 rounded-[36px] bg-panel p-4">
      {/* who it is for leads, the gift is the headline */}
      <div className="flex items-start gap-3.5">
        <span className="keep-tone relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[20px] bg-ink">
          {isPhoto(person.photo) ? (
            <img src={person.photo} alt="" className="size-full object-cover" />
          ) : (
            <FaceDoodle seed={person.id} className="rough size-11 text-paper/70" />
          )}
        </span>
        <div className="min-w-0 flex-1 self-center">
          <p className="truncate text-sm text-muted-foreground">
            {t.forWhom(person.name)}
            {gift.place && ` · ${gift.place}`}
          </p>
          <h2 id={id} className="display mt-1 text-[1.75rem] leading-none text-balance">
            {gift.name}
          </h2>
        </div>
        {gift.link && (
          <a
            href={gift.link}
            target="_blank"
            rel="noreferrer"
            aria-label={t.openShop}
            className="-mt-1 -mr-1 grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-100 hover:bg-canvas"
          >
            <ArrowUpRight className="size-5" />
          </a>
        )}
      </div>
      {gift.parcelNote && !open && (
        <p className="line-clamp-2 text-sm whitespace-pre-line text-muted-foreground">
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
              autoFocus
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
          className={`capsule h-10 flex-1 px-4 text-sm ${open ? "bg-ink text-paper" : "dotted hover:bg-canvas"}`}
        >
          <PencilDoodle className="size-4" /> {gift.parcelNote ? t.note : t.addNote}
        </button>
        <button
          type="button"
          aria-describedby={id}
          onClick={onDelivered}
          className="capsule h-10 shrink-0 bg-orange px-4 text-sm text-paper transition-colors duration-100 hover:bg-ink"
        >
          <BoxDoodle className="size-4" /> {t.markDelivered}
        </button>
      </div>
    </div>
  );
}

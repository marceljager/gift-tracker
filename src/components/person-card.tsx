import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useIsPresent,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { CheckDoodle as Check, EllipsisDoodle as Ellipsis, PencilDoodle as Pencil, TrashDoodle as Trash2 } from "@/components/naive";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GiftIconDoodle, PinDoodle as MapPin, ArrowLeftDoodle as ArrowLeft, ArrowUpRightDoodle as ArrowUpRight, CameraDoodle as Camera, BulbDoodle as Lightbulb, BoxDoodle as PackageCheck, ScissorsDoodle as Scissors, BagDoodle as ShoppingBag, TruckDoodle as Truck } from "@/components/naive";
import {
  scale,
  spring,
  transition,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion";
import { Money } from "@/components/overview";
import {
  BoxDoodle,
  BulbDoodle,
  FaceDoodle,
  GiftDoodle,
  PlusDoodle,
  Sparkle,
  Squiggle,
  TruckDoodle,
} from "@/components/naive";
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number";
import {
  isPhoto,
  kc,
  totals,
  type Gift,
  type Person,
  type Step,
  STEPS,
  stepWord,
} from "@/lib/gifts";
import { useT } from "@/lib/i18n";
import { usePrices } from "@/lib/settings";
import { PlusButton } from "@/components/plus-button";

export const STEP_ICON: Record<Step, typeof Lightbulb> = {
  idea: Lightbulb,
  bought: Truck,
  received: PackageCheck,
};

/** Step capsule: idea is a dotted outline, bought fills orange, received fills violet. */
const tone = (step: Step) =>
  step === "idea"
    ? "dotted"
    : step === "bought"
      ? "bg-orange text-paper"
      : "bg-violet text-paper";
export const stepClass = (step: Step) =>
  `capsule h-10 px-4 transition-colors duration-200 ${tone(step)}`;
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/**
 * The row's one action, drawn as what the tap does: an idea gets a solid orange "bought" button (the task),
 * a gift on the way a quiet dotted "received" one. Received gifts are done and have none; the sheet steps back.
 */
function StepButton({
  gift,
  onStep,
  className = "",
}: {
  gift: Gift;
  onStep: (step: Step) => void;
  className?: string;
}) {
  const t = useT();
  const press = useTempoTransition(spring.press);
  const reduce = useShouldReduceMotion();
  // only ideas carry this button; from bought on, the row shows the mini tracker
  if (gift.step !== "idea") return null;
  const Icon = gift.craft ? Scissors : ShoppingBag;
  return (
    <motion.button
      type="button"
      onClick={() => onStep("bought")}
      aria-label={t.markAs(gift.name, stepWord(t, "bought", gift.craft))}
      initial={{ transform: "scale(1)" }}
      whileTap={{ transform: reduce ? "scale(1)" : `scale(${scale.press})` }}
      transition={press}
      className={`pop capsule h-11 shrink-0 gap-2 bg-orange px-4 whitespace-nowrap text-paper outline-none ${className}`}
    >
      <Icon aria-hidden className="size-5" />
      <span aria-hidden>{gift.craft ? t.madeIt : t.boughtIt}</span>
    </motion.button>
  );
}

// every popup menu looks the same: plain capsules in a panel; concentric corners: panel radius = item radius (24) + padding (8)
const menuPanel =
  "flex min-w-48 flex-col gap-2 rounded-[32px] border-0 bg-panel p-2 text-ink shadow-[0_16px_40px_-12px_rgb(7_6_7/0.35)] ring-0";
const menuItem =
  "h-12 cursor-pointer gap-3 rounded-[24px] px-5 text-base font-medium transition-colors duration-100 focus:bg-canvas [&_svg]:size-5";

/**
 * The Idea → Bought → Home stepper in miniature: dots on a line, filled up to the gift's step, home ends in a check.
 * The dots are too small to aim at, so the whole thing is one 44pt button that opens a small menu of all three steps:
 * a stray tap changes nothing, and a gift can go back as easily as forward.
 * `onColor`: drawn in paper for the coloured Sorted block.
 */
export function MiniTracker({ gift, onStep, onColor = false }: { gift: Gift; onStep: (step: Step) => void; onColor?: boolean }) {
  const t = useT();
  const reduce = useShouldReduceMotion();
  const pop = useTempoTransition(spring.press);
  const at = STEPS.indexOf(gift.step);
  const fill = onColor ? "bg-paper" : "bg-ink";
  const ring = onColor ? "border-paper/70" : "border-ink/40";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${gift.name}: ${stepWord(t, gift.step, gift.craft)}`}
        className={`grid h-11 min-w-11 shrink-0 place-items-center rounded-full px-2 outline-none transition-colors duration-100 ${
          onColor ? "hover:bg-paper/15 aria-expanded:bg-paper/15" : "hover:bg-ink/8 aria-expanded:bg-ink/8"
        }`}
      >
        <span aria-hidden className="flex items-center">
          {STEPS.map((s, i) => {
            const done = i <= at;
            const home = done && i === STEPS.length - 1;
            return (
              <Fragment key={s}>
                {i > 0 && <span className={`h-0.5 w-3 ${done ? fill : onColor ? "bg-paper/35" : "bg-ink/20"}`} />}
                <motion.span
                  key={`${s}-${done}`}
                  initial={{ transform: reduce || !done ? "scale(1)" : "scale(0.4)" }}
                  animate={{ transform: "scale(1)" }}
                  transition={pop}
                  className={
                    home
                      ? `grid size-6 place-items-center rounded-full ${fill} ${onColor ? "text-violet" : "text-paper"}`
                      : `size-2.5 rounded-full ${done ? fill : `border-[1.5px] ${ring}`}`
                  }
                >
                  {home && <Check className="size-4" />}
                </motion.span>
              </Fragment>
            );
          })}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className={menuPanel}
      >
        {STEPS.map((s) => {
          const Icon = STEP_ICON[s];
          const current = s === gift.step;
          return (
            <DropdownMenuItem
              key={s}
              aria-current={current || undefined}
              onSelect={() => !current && onStep(s)}
              className={`${menuItem} ${current ? "bg-orange text-paper focus:bg-orange focus:text-paper not-data-[variant=destructive]:focus:**:text-paper" : ""}`}
            >
              <Icon /> {stepWord(t, s, gift.craft)}
              {current && <Check className="ml-auto" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const StepIcon = ({ step, className }: { step: Step; className?: string }) => {
  const Icon = STEP_ICON[step];
  return <Icon aria-hidden className={className} />;
};

/** Icon plus word, the content of a full step capsule. */
export const StepLabel = ({ step, craft }: { step: Step; craft?: boolean }) => {
  const t = useT();
  return (
  <span className="flex items-center justify-center gap-1.5">
    {craft && step === "bought" ? (
      <Scissors aria-hidden className="size-4" />
    ) : (
      <StepIcon step={step} className="size-4" />
    )}
    {stepWord(t, step, craft)}
  </span>
  );
};

const host = (link: string) => new URL(link).hostname.replace(/^www\./, "");

/** Compact row in the list: who, how far along, how much. Opens the person's page. */
/** Two tiles per line on a phone, more on wider screens. */
export const PEOPLE_GRID = "grid-cols-2 md:grid-cols-4 lg:grid-cols-6";

// where the presents sit around a done person's picture, peeking over its edges; a fixed festive palette, since a
// theme carries only two or three colours of its own
const PRESENTS = [
  { className: "-right-[6%] -bottom-[5%] w-[36%] rotate-[8deg] [--highlight:#e63946]" },
  { className: "-top-[7%] -left-[6%] w-[28%] -rotate-12 [--highlight:#ffbe0b]" },
  { className: "-left-[5%] bottom-[14%] w-[22%] rotate-[14deg] [--highlight:#3a86ff]" },
  { className: "top-[10%] -right-[5%] w-[20%] -rotate-[10deg] [--highlight:#2a9d8f]" },
  { className: "-bottom-[7%] left-[30%] w-[20%] -rotate-6 [--highlight:#ff70a6]" },
  { className: "-top-[6%] left-[40%] w-[18%] rotate-12 [--highlight:#8338ec]" },
];

/** Frosted floating glass for the bottom nav; the shadow stays tight, so it never spills into the home bar strip below. */
export const GLASS =
  "rounded-[32px] bg-panel/60 shadow-[0_2px_16px_-6px_rgb(7_6_7/0.22),inset_0_1px_0_rgb(255_255_255/0.7)] ring-1 ring-ink/10 backdrop-blur-xl backdrop-saturate-150 night:bg-panel/90 night:shadow-[0_2px_16px_-6px_rgb(0_0_0/0.6)] night:ring-ink/8";

/**
 * A person on the main list as a photo tile. The job is a gift for everyone, so the tile says what is left to buy,
 * not what it costs: with ideas it names the next one; with none it offers to add one right there.
 * People marked done keep their colours and get a little pile of presents around the picture, one per gift (up to six).
 */
export function PersonCard({
  person,
  onOpen,
  onAddIdea,
  done,
}: {
  person: Person;
  onOpen: () => void;
  onAddIdea?: () => void;
  done?: boolean;
}) {
  const t = useT();
  // the second line counts: gifts already bought or home, and ideas still to buy
  const ideas = person.gifts.filter((g) => g.step === "idea").length;
  const gifts = person.gifts.length - ideas;
  // the picture is a square tile; the name and the next idea sit under it, so they never cover a photo
  const photo = isPhoto(person.photo);
  return (
    <div className="group relative isolate flex flex-col gap-2.5">
      <div
        className={`relative aspect-square overflow-hidden rounded-[24px] ${
          photo ? "bg-ink" : "bg-panel card-edge text-ink"
        }`}
      >
        {photo ? (
          <img
            src={person.photo}
            alt=""
            className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <FaceDoodle
            seed={person.id}
            face={person.face}
            className="rough absolute inset-0 m-auto aspect-square h-auto w-[60%] text-ink"
          />
        )}
      </div>
      {done && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 aspect-square">
          {PRESENTS.slice(0, Math.max(1, person.gifts.length)).map((p, i) => (
            <GiftDoodle
              key={i}
              className={`rough absolute h-auto text-ink animate-float motion-reduce:animate-none ${p.className}`}
              style={{ animationDelay: `${i * -0.7}s` }}
            />
          ))}
          <Sparkle className="rough absolute -top-3 right-[18%] size-5 animate-twinkle text-highlight motion-reduce:animate-none" />
        </div>
      )}
      <button
        type="button"
        onClick={onOpen}
        className="min-w-0 px-1 text-left text-ink outline-none after:absolute after:inset-0 after:rounded-[24px] focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-current"
      >
        {/* one row: the name, and the counts at its end; with nothing yet, an idea count of 0 */}
        <span className="flex items-center gap-3">
          <span className="display min-w-0 flex-1 truncate text-nowrap! pb-[0.05em] text-[1.5rem] leading-none">
            {person.name}
          </span>
          <span className="sr-only">{gifts || ideas ? t.tileCounts(gifts, ideas) : t.noIdeasYet}</span>
          <span aria-hidden className="flex shrink-0 items-center gap-2.5 text-sm text-muted-foreground tabular-nums">
            {gifts > 0 && (
              <span className="flex items-center gap-1">
                <GiftIconDoodle className="size-4" /> {gifts}
              </span>
            )}
            {(ideas > 0 || gifts === 0) && (
              <span className="flex items-center gap-1">
                <BulbDoodle className="size-4" /> {ideas}
              </span>
            )}
          </span>
        </span>
      </button>
      {onAddIdea && (
        <PlusButton
          onClick={onAddIdea}
          aria-label={t.addIdeaFor(person.name)}
          className="absolute top-2.5 right-2.5 z-10 size-11 rounded-[14px]"
          iconClassName="size-5"
        />
      )}
    </div>
  );
}

/**
 * Without `onColor`: the ideas as gift tags in a grid, two on a phone and more as the card widens. Each tag is the
 * name large, only the details that exist (price, shop, note, link), and its buy capsule as the footer.
 * `onColor`: the rows inside the coloured "sorted" block: paper text, no prices, and a received gift ends in a filled
 * check that pops in.
 */
function GiftList({
  gifts,
  onEditGift,
  onStep,
  onColor,
}: {
  gifts: Gift[];
  onEditGift: (gift: Gift) => void;
  onStep: (giftId: string, step: Step) => void;
  onColor?: boolean;
}) {
  const t = useT();
  const prices = usePrices();
  const move = useTempoTransition(spring.reflow);
  const fade = useTempoTransition(transition.fade);
  return (
    <ul
      className={
        onColor
          ? "mt-2 border-t-[1.5px] border-dotted border-paper/35"
          : // the grid follows the card, not the screen: half width beside Sorted, full width without it
            "mt-6 grid grid-cols-2 gap-3 @md:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5"
      }
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {gifts.map((gift) => (
          <motion.li
            key={gift.id}
            layoutId={gift.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { ...move, opacity: fade },
            }}
            exit={{ opacity: 0, scale: 0.96, transition: fade }}
            transition={move}
            className={
              onColor
                ? "grid grid-cols-[1fr_auto] items-center gap-x-4 border-b-[1.5px] border-dotted border-paper/35 py-1 last:border-b-0"
                : // one idea alone gets the whole width, so it never sits as half a row
                  `dotted relative flex min-w-0 flex-col gap-3 rounded-[24px] p-3 ${gifts.length === 1 ? "col-span-full" : ""}`
            }
          >
            {onColor ? (
              <>
                <button
                  type="button"
                  onClick={() => onEditGift(gift)}
                  className="block min-h-11 w-full min-w-0 rounded-[12px] py-1 text-left outline-none hover:text-paper/75"
                >
                  <span className="line-clamp-2 text-lg leading-snug font-medium wrap-break-word">{gift.name}</span>
                  {gift.step === "bought" && gift.parcelNote && (
                    <span className="block truncate text-sm">{gift.parcelNote}</span>
                  )}
                </button>
                <MiniTracker gift={gift} onStep={(step) => onStep(gift.id, step)} onColor />
              </>
            ) : (
              <>
                {/* the tag's string hole */}
                <span aria-hidden className="dotted absolute top-3 right-3 size-3 rounded-full text-muted-foreground" />
                <button
                  type="button"
                  onClick={() => onEditGift(gift)}
                  className="flex min-h-11 w-full flex-col gap-1.5 rounded-[14px] px-1 pt-4 text-left outline-none transition-colors duration-100 hover:text-orange"
                >
                  <span className="line-clamp-3 text-lg leading-snug font-medium wrap-break-word">{gift.name}</span>
                  {/* only what is known; a missing price is not worth a line of grey */}
                  {prices && gift.price != null && (
                    <span className="font-medium tabular-nums">{kc(gift.price)} Kč</span>
                  )}
                  {(gift.place || gift.craft) && (
                    <span className="flex min-w-0 items-start gap-1 text-sm text-muted-foreground">
                      {gift.craft ? (
                        <Scissors aria-hidden className="mt-0.5 size-4 shrink-0" />
                      ) : (
                        <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
                      )}
                      <span className="line-clamp-2 wrap-anywhere">{gift.craft ? t.handmade : gift.place}</span>
                    </span>
                  )}
                  {gift.note && <span className="line-clamp-2 text-sm text-muted-foreground">{gift.note}</span>}
                </button>
                {gift.link && (
                  <a
                    href={gift.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="-mt-2 inline-flex min-h-11 max-w-full items-center gap-1 self-start px-1 text-sm underline decoration-orange decoration-2 underline-offset-4 transition-colors duration-100 hover:text-orange"
                  >
                    <span className="truncate">{host(gift.link)}</span>
                    <ArrowUpRight className="size-4 shrink-0" />
                  </a>
                )}
                {/* the footer: tags in a row keep their buttons on one line, whatever the names above them */}
                <StepButton gift={gift} onStep={(step) => onStep(gift.id, step)} className="mt-auto w-full" />
              </>
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

/**
 * The list tile, grown: the person's photo runs edge to edge from the very top of the page. Scrolling slides it up
 * until only a bar of it is left, which sticks: back, the name centered, and the menu stay on the photo.
 */
export function PersonHero({
  person,
  onBack,
  onEdit,
  onRename,
  onTravel,
  menu,
}: {
  person: Person;
  onBack: () => void;
  onEdit: () => void;
  onRename: (name: string) => void;
  /** how far the page must scroll for the hero to finish shrinking into the pill */
  onTravel?: (travel: number) => void;
  menu: ReactNode;
}) {
  const t = useT();
  const [renaming, setRenaming] = useState(false);
  const hero = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  // travel: how far the page scrolls while the hero shrinks; dy and scale: where the big name ends up, in the row's middle
  const [fit, setFit] = useState({ travel: 0, dy: 0, scale: 1, rowTop: 0, rowSide: 10, height: 0 });
  const reportTravel = useRef(onTravel);
  reportTravel.current = onTravel;
  useLayoutEffect(() => {
    const measure = () => {
      if (!hero.current || !bar.current || !row.current || !name.current)
        return;
      const travel = Math.max(
        0,
        hero.current.offsetHeight - bar.current.offsetHeight,
      );
      const rowMiddle = row.current.offsetTop + row.current.offsetHeight / 2;
      const nameMiddle = name.current.offsetTop + name.current.offsetHeight / 2;
      const size = parseFloat(getComputedStyle(name.current).fontSize);
      reportTravel.current?.(travel);
      setFit({
        travel,
        dy: rowMiddle - nameMiddle,
        scale: 24 / size,
        rowTop: row.current.offsetTop,
        // the row is centred with padding, so its left inset is also its right one
        rowSide: row.current.getBoundingClientRect().left - hero.current.getBoundingClientRect().left,
        height: hero.current.offsetHeight,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (hero.current) observer.observe(hero.current);
    if (bar.current) observer.observe(bar.current);
    return () => observer.disconnect();
  }, [person.name]);
  const { travel, dy, scale, rowTop, rowSide, height } = fit;
  const { scrollY } = useScroll();
  const progress = useMotionValue(0);
  // While the page slides out, the window already scrolls for the next screen: hold the hero where it was.
  const present = useIsPresent();
  const follow = useRef(present);
  follow.current = present;
  const toProgress = (v: number) =>
    travel ? Math.min(Math.max(v / travel, 0), 1) : 0;
  const lastScroll = useRef(0);
  useMotionValueEvent(scrollY, "change", (v) => {
    if (!follow.current) return;
    lastScroll.current = v;
    progress.set(toProgress(v));
  });
  useLayoutEffect(() => {
    if (!follow.current) return;
    lastScroll.current = scrollY.get();
    progress.set(toProgress(lastScroll.current));
  });
  // one name: it rides up with the scroll and shrinks into the middle of the sticky row
  const nameY = useTransform(progress, (p) => p * dy);
  const nameScale = useTransform(progress, (p) => 1 + p * (scale - 1));
  // the doodle goes soft as it turns into the row's background; the photo only fades and zooms, since a blur redrawn every frame on a full-width photo made scrolling lag
  const photoBlur = useTransform(progress, (p) => `blur(${p * 18}px)`);
  const photoScale = useTransform(progress, (p) => 1 + p * 0.15);
  const camera = useTransform(progress, [0, 0.4], [1, 0]);
  // once it has mostly faded it stops taking taps, so it can't catch taps meant for what scrolls under it
  const cameraHit = useTransform(camera, (o) => (o > 0.5 ? "auto" : "none"));
  // a drawn face sits straight on the page; a photo keeps the gradients that keep white text readable on it,
  // and grows more transparent with the scroll, so the sticky row ends on the page colour, not a dark bar
  const photo = isPhoto(person.photo);
  const photoFade = useTransform(progress, [0, 1], [1, 0]);
  // the whole hero ground (page colour, photo, shading) shrinks with the scroll into a floating glass pill,
  // wrapping the stuck row with 4px at the sides (10px from the screen on a phone) and 6px above and below (row 48px, pill 56px)
  const pillTop = rowTop - 4;
  const pillBottom = height - pillTop - 56;
  const frameTop = useTransform(progress, (p) => p * pillTop);
  const frameBottom = useTransform(progress, (p) => p * pillBottom);
  const frameSide = useTransform(progress, (p) => `${-16 + p * (rowSide - 4 + 16)}px`);
  const frameRadius = useTransform(progress, (p) => p * 32);
  const frameGround = useTransform(progress, (p) => `color-mix(in oklab, var(--canvas) ${100 - p * 40}%, transparent)`);
  const frameShadow = useTransform(
    progress,
    (p) =>
      `0 16px 40px -12px rgb(7 6 7 / ${0.3 * p}), 0 0 0 1px color-mix(in oklab, var(--ink) ${10 * p}%, transparent)`,
  );
  // once most of the photo is gone the text and buttons switch to the light-page style
  const [faded, setFaded] = useState(false);
  useMotionValueEvent(progress, "change", (p) => setFaded(p > 0.55));
  const light = !photo || faded;
  return (
    // fades in and out as the page slides, so the hero never shows a hard edge against the list
    <motion.div
      ref={hero}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
      exit={{ opacity: 0, transition: { duration: 0.18, ease: "easeOut" } }}
      // pinned at the top from the start, so the scroll never moves it and only the shrink is animated (no catch-up shake);
      // leaving: sticky would react to the next screen's scroll, so hold the hero where it last sat instead
      // 1px above the top, so a rounding gap never shows a white line over the photo
      style={present ? { top: -1 } : { transform: `translateY(${lastScroll.current - 1}px)` }}
      data-light={light ? "" : undefined}
      className={`group/hero ${present ? "sticky" : "relative"} pointer-events-none z-10 isolate transition-colors duration-200 ${light ? "text-ink" : "keep-tone text-paper"}`}
    >
      {/* the ground bleeds 16px past both edges (clipped by the page), so the slide's overshoot never shows where it ends;
          scrolling, it shrinks into the pill, taking the photo and its shading with it */}
      <motion.div
        aria-hidden
        style={{
          top: frameTop,
          bottom: frameBottom,
          left: frameSide,
          right: frameSide,
          borderRadius: frameRadius,
          backgroundColor: frameGround,
          boxShadow: frameShadow,
        }}
        className="absolute -z-20 overflow-hidden backdrop-blur-xl backdrop-saturate-150"
      >
        {photo && (
          <>
            <motion.img
              src={person.photo}
              alt=""
              style={{ scale: photoScale, opacity: photoFade }}
              className="absolute inset-0 size-full max-w-none object-cover"
            />
            {/* darkens the top under the buttons and the bottom under the name, so both read over any photo */}
            <motion.span aria-hidden style={{ opacity: photoFade }} className="keep-tone absolute inset-0">
              <span className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-ink/50 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-ink/85 to-transparent" />
            </motion.span>
          </>
        )}
      </motion.div>
      {!photo && (
        <motion.span
          aria-hidden
          style={{ filter: photoBlur, opacity: photoFade }}
          className="absolute inset-0 -z-10 grid place-items-center"
        >
          <FaceDoodle
            seed={person.id}
            face={person.face}
            className="rough w-2/5 max-w-60 text-ink"
          />
        </motion.span>
      )}

      {/* on iOS 27.3 the open Duo draws under its 84pt status column (951 - 867), so the top controls keep clear of it */}
      <motion.div
        ref={bar}
        className="pointer-events-auto absolute inset-x-0 top-0 z-10 px-4 pt-[max(15px,env(safe-area-inset-top))] pb-2 pl-[max(14px,env(safe-area-inset-left))] pr-[max(14px,env(safe-area-inset-right))] md:px-14 duo-open:pr-[max(3.5rem,calc(100vw-851px))]! duo-closed:pr-[max(1rem,calc(100vw-366px))]!"
      >
        <nav
          ref={row}
          aria-label={t.person}
          className="mx-auto flex h-12 max-w-[1328px] items-center justify-between gap-2"
        >
          <button
            type="button"
            onClick={onBack}
            aria-label={t.backToEveryone}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-ink/30 text-paper transition-colors duration-100 hover:bg-ink/60 group-data-light/hero:bg-ink/8 group-data-light/hero:text-ink group-data-light/hero:hover:bg-ink/15"
          >
            <ArrowLeft className="size-5" />
          </button>
          {menu}
        </nav>
      </motion.div>

      {/* name in the middle column, the camera in the right one, so both sit on one line */}
      <div className="mx-auto grid aspect-square max-h-[30rem] w-full max-w-[1440px] grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] content-end items-center gap-2 px-4 pt-[calc(env(safe-area-inset-top)+4rem)] pb-6 md:aspect-auto md:h-96 md:px-14 duo-open:pr-[max(3.5rem,calc(100vw-851px))]! duo-closed:pr-[max(1rem,calc(100vw-366px))]! md:pb-10">
        <motion.h1
          ref={name}
          style={{ y: nameY, scale: nameScale }}
          className="display status-type pointer-events-none relative z-20 col-start-2 text-center wrap-anywhere"
        >
          {/* tap the name to rewrite it in place: Enter or leaving the field saves, Escape keeps the old name */}
          {renaming ? (
            <input
              autoFocus
              defaultValue={person.name}
              aria-label={t.name}
              enterKeyHint="done"
              autoComplete="off"
              onFocus={(e) => e.currentTarget.select()}
              onBlur={(e) => {
                const next = e.currentTarget.value.trim();
                if (next && next !== person.name) onRename(next);
                setRenaming(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") e.currentTarget.value = person.name;
                if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
              }}
              className="pointer-events-auto h-[calc(0.94em+2px)] w-full border-b-2 border-dotted border-current/40 bg-transparent p-0 text-center outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setRenaming(true)}
              aria-label={t.renameOf(person.name)}
              className="pointer-events-auto max-w-full cursor-text border-b-2 border-transparent text-center decoration-current/40 decoration-dotted decoration-2 underline-offset-[0.12em] outline-none hover:underline focus-visible:underline"
            >
              {person.name}
            </button>
          )}
        </motion.h1>
        {!photo && (
          <motion.button
            type="button"
            onClick={onEdit}
            style={{ opacity: camera, pointerEvents: cameraHit }}
            aria-label={t.addPhotoOf(person.name)}
            className="grid size-11 place-items-center rounded-full bg-ink/8 transition-colors duration-100 hover:bg-ink hover:text-paper"
          >
            <Camera className="size-5" />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

/** Edit and remove, behind the dots in the header: a small popover in the app's own dotted capsules. */
export function PersonMenu({
  person,
  onRename,
  onToggleDone,
  onRemove,
}: {
  person: Person;
  onRename: () => void;
  onToggleDone: () => void;
  onRemove: () => void;
}) {
  const t = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="grid size-11 shrink-0 place-items-center rounded-full bg-ink/30 text-paper outline-none transition-colors duration-100 hover:bg-ink/60 aria-expanded:bg-ink/60 group-data-light/hero:bg-ink/8 group-data-light/hero:text-ink group-data-light/hero:hover:bg-ink/15 group-data-light/hero:aria-expanded:bg-ink/15"
        aria-label={t.optionsFor(person.name)}
      >
        <Ellipsis className="size-6" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className={menuPanel}
      >
        <DropdownMenuItem className={menuItem} onSelect={onRename}>
          <Pencil /> {t.edit}
        </DropdownMenuItem>
        <DropdownMenuItem className={menuItem} onSelect={onToggleDone}>
          <Check /> {person.done ? t.notDone : t.markDone}
        </DropdownMenuItem>
        <DropdownMenuItem
          className={`${menuItem} text-destructive focus:bg-destructive/10`}
          variant="destructive"
          onSelect={onRemove}
        >
          <Trash2 /> {t.remove}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The person's page: their overview and every gift and idea. */
export function PersonPage({
  person,
  onAddGift,
  onToggleDone,
  onEditGift,
  onStep,
}: {
  person: Person;
  onAddGift: () => void;
  onToggleDone: () => void;
  onEditGift: (gift: Gift) => void;
  onStep: (giftId: string, step: Step) => void;
}) {
  const t = useT();
  const prices = usePrices();
  const { planned, spent, count } = totals(person.gifts);
  const ideas = person.gifts.filter((g) => g.step === "idea");
  const bought = person.gifts.filter((g) => g.step === "bought");
  const received = person.gifts.filter((g) => g.step === "received");

  const done = bought.length + received.length;
  const allHome = count > 0 && received.length === count;
  const reduce = useShouldReduceMotion();
  // handmade gifts share the bought step, so the sub-heading names what is in it
  const boughtTitle = bought.every((g) => g.craft)
    ? t.sectionCrafted
    : bought.some((g) => g.craft)
      ? t.boughtAndCrafted
      : t.boughtOnTheWay;
  // section labels are small caps pills so they never read as one more gift
  const sub = "mt-6 mb-1 flex w-fit items-center gap-1.5 rounded-full bg-paper/15 py-1 pr-3 pl-2 text-xs font-semibold tracking-wider uppercase";

  return (
    <>
      {/* Ideas are the work: a cream panel of gift tags first (it never moves, so a tap never jumps the page). What is
          bought or home is the reward: one colour block beside it, under it on a phone. */}
      <LayoutGroup>
        <div className="mx-auto grid max-w-[1328px] items-start gap-4 md:grid-cols-2">
          <section
            aria-labelledby="ideas"
            className={`@container rounded-[32px] bg-panel card-edge p-5 md:rounded-[40px] md:p-10 ${
              done ? "" : "md:col-span-2"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="min-w-0">
                <h3
                  id="ideas"
                  className="display compact-heading flex items-center gap-2 text-title"
                >
                  <BulbDoodle className="rough-sm size-[0.8em] shrink-0" />
                  <span className="relative">
                    {t.ideasToBuy}
                    <Squiggle />
                  </span>
                </h3>
              </div>
              <PlusButton
                onClick={onAddGift}
                aria-label={t.addIdeaFor(person.name)}
                className="ml-auto size-12 shrink-0 rounded-full"
              />
            </div>
            {ideas.length ? (
              <GiftList gifts={ideas} onEditGift={onEditGift} onStep={onStep} />
            ) : count ? (
              <p className="mt-6 border-t-[1.5px] border-dotted border-ink pt-5 text-muted-foreground">
                {t.nothingLeftFor(person.name)}
              </p>
            ) : (
              // no gifts at all: a real invitation, not a blank card
              <div className="mt-6 flex flex-col items-center gap-4 border-t-[1.5px] border-dotted border-ink pt-10 pb-4 text-center">
                <span className="relative">
                  <GiftDoodle aria-hidden className="rough size-24 -rotate-6 animate-float text-ink motion-reduce:animate-none" />
                  <Sparkle aria-hidden className="rough absolute -top-1 -right-6 size-5 animate-twinkle text-highlight motion-reduce:animate-none" />
                </span>
                <div className="flex flex-col items-center gap-1">
                  <p className="body-lead">{t.noIdeas}</p>
                  <p className="max-w-xs text-balance text-muted-foreground">{t.roughIdea}</p>
                </div>
                <button type="button" onClick={onAddGift} className="capsule pop mt-2 bg-orange text-paper">
                  <PlusDoodle aria-hidden className="size-5" /> {t.addAnIdea}
                </button>
              </div>
            )}
          </section>

          {done > 0 && (
            <section
              aria-labelledby="sorted"
              className="relative isolate overflow-hidden rounded-[32px] bg-violet p-6 text-paper md:rounded-[40px] md:p-10"
            >
              <AnimatePresence initial={false}>
                {allHome && (
                  <motion.span
                    key="party"
                    aria-hidden
                    initial={{ opacity: 0, transform: reduce ? "none" : "translateY(16px) rotate(-6deg)" }}
                    animate={{ opacity: 1, transform: "translateY(0px) rotate(-6deg)" }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="absolute top-4 right-4 -z-10 md:top-8 md:right-8"
                  >
                    <GiftDoodle className="rough size-24 animate-float text-paper [--highlight:var(--orange)] motion-reduce:animate-none md:size-32" />
                    <Sparkle className="rough absolute -top-2 -left-5 size-5 animate-twinkle text-paper/80 motion-reduce:animate-none" />
                  </motion.span>
                )}
              </AnimatePresence>
              <h3
                id="sorted"
                className="display compact-heading flex items-baseline gap-3 text-paper"
              >
                {allHome ? t.allHome : t.sorted}
                <span className="flex tabular-nums text-paper/75">
                  <SlidingNumber number={done} aria-hidden />
                  <span aria-hidden>/{count}</span>
                  <span className="sr-only">{`${done}/${count}`}</span>
                </span>
              </h3>
              {/* one pip per gift: home is solid, on the way half, still an idea only a ring; they fill as gifts move */}
              <ul aria-hidden className="mt-4 flex flex-wrap gap-1.5">
                {[...received, ...bought, ...ideas].map((g, i) => (
                  <li
                    key={i}
                    className={`size-3 rounded-full border-[1.5px] border-paper transition-colors duration-500 ${
                      g.step === "received" ? "bg-paper" : g.step === "bought" ? "bg-paper/45" : ""
                    }`}
                  />
                ))}
              </ul>
              {allHome && <p className="mt-4 max-w-[60%]">{t.nothingLeft}</p>}

              {bought.length > 0 && (
                <>
                  <h4 className={sub}>
                    <TruckDoodle aria-hidden className="rough-sm size-4" />
                    {boughtTitle} <span className="tabular-nums">{bought.length}</span>
                  </h4>
                  <GiftList gifts={bought} onEditGift={onEditGift} onStep={onStep} onColor />
                </>
              )}
              {received.length > 0 && (
                <>
                  <h4 className={sub}>
                    <BoxDoodle aria-hidden className="rough-sm size-4" />
                    {t.received} <span className="tabular-nums">{received.length}</span>
                  </h4>
                  <GiftList gifts={received} onEditGift={onEditGift} onStep={onStep} onColor />
                </>
              )}
              {/* closing the reward card: done is the owner's call, never worked out from the steps */}
              <button
                type="button"
                onClick={onToggleDone}
                aria-pressed={!!person.done}
                className={`capsule mt-6 h-14 w-full ${
                  person.done ? "bg-paper/15 text-paper hover:bg-paper/25" : "bg-paper text-ink hover:bg-paper/85"
                }`}
              >
                <Check aria-hidden className="size-5" /> {person.done ? t.notDone : t.markDone}
              </button>
            </section>
          )}
        </div>
      </LayoutGroup>

      {/* money is reference: one quiet line after the gifts */}
      {prices && count > 0 && (
        <div className="mx-auto mt-4 grid max-w-[1328px]">
          <Money spent={spent} planned={planned} />
        </div>
      )}
    </>
  );
}

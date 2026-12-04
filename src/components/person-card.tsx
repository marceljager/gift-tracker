import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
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
import { EllipsisDoodle as Ellipsis, PencilDoodle as Pencil, TrashDoodle as Trash2 } from "@/components/naive";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowLeftDoodle as ArrowLeft, ArrowUpRightDoodle as ArrowUpRight, CameraDoodle as Camera, BulbDoodle as Lightbulb, BoxDoodle as PackageCheck, ScissorsDoodle as Scissors, BagDoodle as ShoppingBag, TruckDoodle as Truck } from "@/components/naive";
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
  Squiggle,
  TruckDoodle,
} from "@/components/naive";
import {
  isPhoto,
  kc,
  totals,
  type Gift,
  type Person,
  type Step,
  nextStep,
  stepWord,
} from "@/lib/gifts";
import { useT } from "@/lib/i18n";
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
}: {
  gift: Gift;
  onStep: (step: Step) => void;
}) {
  const t = useT();
  const press = useTempoTransition(spring.press);
  const reduce = useShouldReduceMotion();
  // Received is the end of the row button: a stray tap must not undo it. Going back is the sheet's job.
  const to = nextStep(gift);
  if (!to) return null;
  // the task button is solid orange: buying, or for a handmade gift, crafting it
  const task = to === "bought";
  const Icon = !task ? PackageCheck : gift.craft ? Scissors : ShoppingBag;
  return (
    <motion.button
      type="button"
      onClick={() => onStep(to)}
      aria-label={t.markAs(gift.name, stepWord(t, to, gift.craft))}
      initial={{ transform: "scale(1)" }}
      whileTap={{ transform: reduce ? "scale(1)" : `scale(${scale.press})` }}
      transition={press}
      className={`grid size-11 shrink-0 place-items-center rounded-full outline-none transition-colors duration-100 ${
        task
          ? "bg-orange text-paper hover:bg-ink"
          : "dotted text-muted-foreground hover:bg-panel hover:text-ink"
      }`}
    >
      <Icon aria-hidden className="size-5" />
    </motion.button>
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

/**
 * A person on the main list as a photo tile. The job is a gift for everyone, so the tile says what is left to buy,
 * not what it costs: with ideas it names the next one; with none it offers to add one right there.
 * Waiting and finished people (`quiet`) get the same tile, grayed and faded back.
 */
export function PersonCard({
  person,
  onOpen,
  onAddIdea,
  quiet,
}: {
  person: Person;
  onOpen: () => void;
  onAddIdea?: () => void;
  quiet?: boolean;
}) {
  const t = useT();
  // what the second line names: ideas still to buy, or for people who only wait, what is on the way
  const shown = person.gifts.filter(
    (g) => g.step === (quiet ? "bought" : "idea"),
  );
  return (
    <div
      className={`group relative isolate flex aspect-[4/5] flex-col justify-end keep-tone overflow-hidden rounded-[24px] bg-ink p-3.5 text-paper transition-[filter,opacity] duration-200 ${
        quiet ? "opacity-55 grayscale night:brightness-50 hover:opacity-100 hover:grayscale-0 hover:brightness-100" : ""
      }`}
    >
      {isPhoto(person.photo) ? (
        <img
          src={person.photo}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <FaceDoodle
          seed={person.id}
          className="rough absolute inset-x-0 top-0 bottom-[22%] -z-10 m-auto aspect-square h-auto w-[60%] text-paper/60"
        />
      )}
      {/* keeps the name readable over any photo */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-ink/85 to-transparent"
      />
      <button
        type="button"
        onClick={onOpen}
        className="min-w-0 text-left outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-paper"
      >
        <span className="display block truncate pb-[0.05em] text-[1.5rem] leading-none">
          {person.name}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-sm">
          {shown.length ? (
            <>
              <span className="min-w-0 truncate">{shown[0].name}</span>
              {shown.length > 1 && (
                <span className="shrink-0 opacity-70 tabular-nums">
                  +{shown.length - 1}
                </span>
              )}
            </>
          ) : (
            <span className="opacity-70">
              {quiet ? t.tileAllHome : t.noIdeasYet}
            </span>
          )}
        </span>
      </button>
      {onAddIdea && (
        <PlusButton
          onClick={onAddIdea}
          aria-label={t.addIdeaFor(person.name)}
          className="absolute top-2.5 right-2.5 size-11 rounded-[14px]"
          iconClassName="size-5"
        />
      )}
    </div>
  );
}

/** Gift rows on dotted rules; `quiet` is the denser, muted version for gifts that only wait. */
function GiftList({
  gifts,
  onEditGift,
  onStep,
  quiet,
}: {
  gifts: Gift[];
  onEditGift: (gift: Gift) => void;
  onStep: (giftId: string, step: Step) => void;
  quiet?: boolean;
}) {
  const t = useT();
  const move = useTempoTransition(spring.reflow);
  const fade = useTempoTransition(transition.fade);
  return (
    <ul
      className={`border-t-[1.5px] border-dotted ${quiet ? "mt-3 border-ink/40" : "mt-6 border-ink"}`}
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
            className={`grid grid-cols-[1fr_auto] items-center gap-x-4 border-b-[1.5px] border-dotted ${
              quiet ? "border-ink/40 py-1" : "border-ink py-3"
            }`}
          >
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => onEditGift(gift)}
                className="block min-h-11 w-full rounded-[12px] py-1 text-left outline-none hover:text-orange"
              >
                <span
                  className={`line-clamp-2 wrap-anywhere ${quiet ? "text-muted-foreground" : "body-lead"}`}
                >
                  {gift.name}
                </span>
                {!quiet && (
                  <span className="block truncate text-muted-foreground tabular-nums">
                    {[
                      gift.craft && t.handmade,
                      gift.place,
                      gift.price == null ? t.noPrice : `${kc(gift.price)} Kč`,
                      gift.note,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </button>
              {gift.link && !quiet && (
                <a
                  href={gift.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-1 py-1.5 underline decoration-orange decoration-2 underline-offset-4 hover:text-orange"
                >
                  <span className="truncate">{host(gift.link)}</span>
                  <ArrowUpRight className="size-4 shrink-0" />
                </a>
              )}
            </div>
            <div className="flex items-center gap-3">
              <StepButton
                gift={gift}
                onStep={(step) => onStep(gift.id, step)}
              />
            </div>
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
  menu,
}: {
  person: Person;
  onBack: () => void;
  onEdit: () => void;
  menu: ReactNode;
}) {
  const t = useT();
  const hero = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  // travel: how far the hero slides before it sticks; dy and scale: where the big name ends up, in the row's middle
  const [fit, setFit] = useState({ travel: 0, dy: 0, scale: 1 });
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
      setFit({ travel, dy: travel + rowMiddle - nameMiddle, scale: 24 / size });
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (hero.current) observer.observe(hero.current);
    return () => observer.disconnect();
  }, [person.name]);
  const { travel, dy, scale } = fit;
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
  // the bar counter-moves inside the sliding hero, so it stays at the top of the screen
  const barY = useTransform(progress, (p) => p * travel);
  // one name: it rides up with the scroll and shrinks into the middle of the sticky row
  const nameY = useTransform(progress, (p) => p * dy);
  const nameScale = useTransform(progress, (p) => 1 + p * (scale - 1));
  // the photo goes soft as it turns into the row's background; the slight zoom hides the blurred edges
  const photoBlur = useTransform(progress, (p) => `blur(${p * 18}px)`);
  const photoScale = useTransform(progress, (p) => 1 + p * 0.15);
  const camera = useTransform(progress, [0, 0.4], [1, 0]);
  return (
    // fades in and out as the page slides, so the dark photo never shows a hard edge against the list
    <motion.div
      ref={hero}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
      exit={{ opacity: 0, transition: { duration: 0.18, ease: "easeOut" } }}
      // leaving: sticky would react to the next screen's scroll, so pin the hero where it last sat instead
      style={
        present
          ? { top: -travel }
          : {
              transform: `translateY(${Math.max(0, lastScroll.current - travel)}px)`,
            }
      }
      className={`${present ? "sticky" : "relative"} keep-tone z-10 isolate overflow-y-clip bg-ink text-paper`}
    >
      {/* the photo bleeds a quarter screen past both edges (clipped by the page), stays centred, so the slide's overshoot never shows where it ends */}
      <span aria-hidden className="absolute inset-y-0 -inset-x-[25vw] -z-20 bg-ink" />
      {isPhoto(person.photo) ? (
        <motion.img
          src={person.photo}
          alt=""
          style={{ filter: photoBlur, scale: photoScale }}
          className="absolute inset-y-0 -left-[25vw] -z-10 h-full w-[calc(100%+50vw)] max-w-none object-cover"
        />
      ) : (
        <motion.span
          aria-hidden
          style={{ filter: photoBlur }}
          className="absolute inset-0 -z-10 grid place-items-center"
        >
          <FaceDoodle
            seed={person.id}
            className="rough w-1/2 max-w-80 text-paper/60"
          />
        </motion.span>
      )}
      {/* darkens the top under the buttons and the bottom under the name, so both read over any photo */}
      <span
        aria-hidden
        className="absolute top-0 -inset-x-[25vw] -z-10 h-28 bg-linear-to-b from-ink/50 to-transparent"
      />
      <span
        aria-hidden
        className="absolute bottom-0 -inset-x-[25vw] -z-10 h-2/3 bg-linear-to-t from-ink/85 to-transparent"
      />

      <motion.div
        ref={bar}
        style={{ y: barY }}
        className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-14"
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
            className="grid size-11 shrink-0 place-items-center rounded-full bg-ink/30 text-paper transition-colors duration-100 hover:bg-ink/60"
          >
            <ArrowLeft className="size-5" />
          </button>
          {menu}
        </nav>
      </motion.div>

      {/* name in the middle column, the camera in the right one, so both sit on one line */}
      <div className="mx-auto grid aspect-square max-h-[30rem] w-full max-w-[1440px] grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] content-end items-center gap-2 px-4 pt-[calc(env(safe-area-inset-top)+4rem)] pb-6 md:aspect-auto md:h-96 md:px-14 md:pb-10">
        <motion.h1
          ref={name}
          style={{ y: nameY, scale: nameScale }}
          className="display status-type pointer-events-none relative z-20 col-start-2 text-center wrap-anywhere"
        >
          {person.name}
        </motion.h1>
        {!isPhoto(person.photo) && (
          <motion.button
            type="button"
            onClick={onEdit}
            style={{ opacity: camera }}
            aria-label={t.addPhotoOf(person.name)}
            className="grid size-11 place-items-center rounded-full bg-paper/15 transition-colors duration-100 hover:bg-paper hover:text-ink"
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
  onRemove,
}: {
  person: Person;
  onRename: () => void;
  onRemove: () => void;
}) {
  const t = useT();
  // concentric corners: card radius = item radius (24) + padding (8)
  const item =
    "dotted h-12 cursor-pointer gap-3 rounded-[24px] px-5 text-base font-medium transition-colors duration-100 focus:bg-canvas [&_svg]:size-5";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="grid size-11 shrink-0 place-items-center rounded-full bg-ink/30 text-paper outline-none transition-colors duration-100 hover:bg-ink/60 aria-expanded:bg-ink/60"
        aria-label={t.optionsFor(person.name)}
      >
        <Ellipsis className="size-6" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="flex min-w-48 flex-col gap-2 rounded-[32px] border-0 bg-panel p-2 shadow-[0_16px_40px_-12px_rgb(7_6_7/0.35)] ring-0"
      >
        <DropdownMenuItem className={item} onSelect={onRename}>
          <Pencil /> {t.edit}
        </DropdownMenuItem>
        <DropdownMenuItem
          className={`${item} border-destructive text-destructive focus:bg-destructive/10`}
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
  onEditGift,
  onStep,
}: {
  person: Person;
  onAddGift: () => void;
  onEditGift: (gift: Gift) => void;
  onStep: (giftId: string, step: Step) => void;
}) {
  const t = useT();
  const { planned, spent, count } = totals(person.gifts);
  const ideas = person.gifts.filter((g) => g.step === "idea");
  const bought = person.gifts.filter((g) => g.step === "bought");
  const received = person.gifts.filter((g) => g.step === "received");

  return (
    <>
      {/* Ideas are the work left to do; bought and received only wait, so they step back visually. */}
      <LayoutGroup>
        <section
          aria-labelledby="ideas"
          className="mx-auto max-w-[1328px] rounded-[32px] bg-panel p-6 md:rounded-[40px] md:p-10"
        >
          <div className="flex items-center gap-4">
            <h3
              id="ideas"
              className="display compact-heading flex items-center gap-2"
            >
              <BulbDoodle className="rough-sm size-[0.8em] shrink-0" />
              <span className="relative">
                {t.ideasToBuy}
                <Squiggle />
              </span>
              {ideas.length > 0 && (
                <>
                  {" "}
                  <span className="text-muted-foreground tabular-nums">
                    {ideas.length}
                  </span>
                </>
              )}
            </h3>
            <PlusButton
              onClick={onAddGift}
              aria-label={t.addIdeaFor(person.name)}
              className="ml-auto size-12 shrink-0 rounded-full"
            />
          </div>
          {ideas.length ? (
            <GiftList gifts={ideas} onEditGift={onEditGift} onStep={onStep} />
          ) : (
            <p className="body-lead mt-6 flex items-center gap-4 border-t-[1.5px] border-dotted border-ink pt-6 text-muted-foreground">
              <GiftDoodle className="rough size-20 shrink-0 -rotate-6 text-ink" />
              {person.gifts.length
                ? t.nothingLeftFor(person.name)
                : t.noIdeas}
            </p>
          )}
        </section>

        {bought.length > 0 && (
          <section
            aria-labelledby="bought"
            className="mx-auto mt-10 max-w-[1328px] px-2 md:px-6"
          >
            <h3
              id="bought"
              className="display flex items-center gap-2 text-2xl leading-none text-muted-foreground"
            >
              <TruckDoodle className="rough-sm size-6" />
              {/* handmade gifts share this step, so the heading names what is in it */}
              {bought.every((g) => g.craft)
                ? t.sectionCrafted
                : bought.some((g) => g.craft)
                  ? t.boughtAndCrafted
                  : t.boughtOnTheWay}{" "}
              <span className="tabular-nums">{bought.length}</span>
            </h3>
            <GiftList
              gifts={bought}
              onEditGift={onEditGift}
              onStep={onStep}
              quiet
            />
          </section>
        )}

        {received.length > 0 && (
          <section
            aria-labelledby="received"
            className="mx-auto mt-10 max-w-[1328px] px-2 md:px-6"
          >
            <h3
              id="received"
              className="display flex items-center gap-2 text-2xl leading-none text-muted-foreground"
            >
              <BoxDoodle className="rough-sm size-6" />
              {t.received} <span className="tabular-nums">{received.length}</span>
            </h3>
            <GiftList
              gifts={received}
              onEditGift={onEditGift}
              onStep={onStep}
              quiet
            />
          </section>
        )}
      </LayoutGroup>

      {/* money is reference: one quiet line after the gifts */}
      {count > 0 && (
        <div className="mx-auto mt-10 grid max-w-[1328px]">
          <Money spent={spent} planned={planned} />
        </div>
      )}
    </>
  );
}

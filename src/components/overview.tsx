import { useEffect, useState, type ReactNode } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number";
import { kc } from "@/lib/gifts";
import { countdownDate, daysLeft } from "@/lib/settings";
import { DICTS, LANGS, useT, type Lang } from "@/lib/i18n";
import {
  BagDoodle,
  GiftDoodle,
  PersonPlusDoodle,
  TreeDoodle,
  PiggyDoodle,
  Sparkle,
} from "@/components/naive";

/** The one card that matters: how much is left to buy, and where every gift stands. */
export function Progress({
  number,
  people,
  idea,
  bought,
  received,
}: {
  number: ReactNode;
  people: number;
  idea: number;
  bought: number;
  received: number;
}) {
  const t = useT();
  const parts = [
    { n: received, label: t.barHome, fill: "bg-paper" },
    { n: bought, label: t.barOnTheWay, fill: "bg-paper/45" },
    { n: idea, label: t.barToBuy, fill: "bg-paper/15" },
  ];
  return (
    <div className="relative isolate col-span-2 flex flex-col gap-6 overflow-hidden rounded-[28px] bg-violet p-5 text-paper md:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 whitespace-nowrap">
          <BagDoodle className="rough-sm size-6 shrink-0" />
          {t.stillToBuy}
        </p>
      </div>
      {/* on the hero block the gift takes the action colour, so in Christmas a green box sits on the red */}
      <GiftDoodle className="rough absolute right-4 bottom-[5.25rem] -z-10 size-28 -rotate-6 animate-float text-paper [--highlight:var(--orange)] motion-reduce:animate-none md:right-10 md:size-40" />
      <Sparkle className="rough absolute right-36 bottom-36 -z-10 size-5 animate-twinkle text-paper/70 motion-reduce:animate-none md:right-56" />
      {/* same as the countdown: both trimmed to the baseline, the one-line label sits on the number's baseline */}
      <div className="flex items-end gap-3">
        <p className="display text-[5.5rem] leading-none tabular-nums [text-box:trim-both_cap_alphabetic] md:text-[7rem]">
          {number}
        </p>
        <p className="whitespace-nowrap text-paper/75 [text-box:trim-both_cap_alphabetic]">
          {t.giftsWord(idea)}
          {people > 0 && ` ${t.forPeople(people)}`}
        </p>
      </div>
      {/* Thin segmented bar; each count sits right under its own segment, so the bar is its own legend. */}
      <ul
        aria-label={t.whereGiftsAre}
        className="flex gap-1.5 tabular-nums"
      >
        {parts.map(
          (part, i) =>
            part.n > 0 && (
              <li
                key={part.label}
                className="flex min-w-fit basis-0 flex-col gap-2.5 transition-[flex-grow] duration-500"
                style={{ flexGrow: part.n }}
              >
                {/* segments draw in from the left, one after another */}
                <motion.span
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22, delay: 0.15 + i * 0.12 }}
                  className={`rough-sm h-2.5 origin-left rounded-full ${part.fill}`}
                />
                <span className="flex items-baseline gap-1.5 pr-2 whitespace-nowrap text-paper/75">
                  <span className="display text-xl leading-none text-paper">
                    {part.n}
                  </span>
                  {part.label}
                </span>
              </li>
            ),
        )}
      </ul>
    </div>
  );
}

/** Money is reference, not a task: spent against planned, quiet and small. */
export function Money({ spent, planned }: { spent: number; planned: number }) {
  const t = useT();
  if (!planned) return null;
  const left = planned - spent;
  return (
    <div className="col-span-2 flex flex-col gap-3 rounded-[24px] bg-panel card-edge px-5 py-4 tabular-nums md:rounded-[28px] md:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="flex items-center gap-2">
          <PiggyDoodle className="rough-sm size-7 self-center" />
          {kc(spent)} Kč
          <span className="text-muted-foreground">{t.spent}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          {left > 0
            ? t.toGoOf(kc(left), kc(planned))
            : t.allSpent}
        </p>
      </div>
      <div
        role="meter"
        aria-label={t.spentOfPlanned}
        aria-valuemin={0}
        aria-valuemax={planned}
        aria-valuenow={spent}
        className="rough-sm h-1.5 overflow-hidden rounded-full bg-ink/10"
      >
        <div
          className="h-full rounded-full bg-ink/45 transition-[width] duration-500"
          style={{ width: `${(spent / planned) * 100}%` }}
        />
      </div>
    </div>
  );
}

/** The top of a screen: a cream lead card beside the stats, straight on the canvas. */
export function Overview({
  label,
  lead,
  stats,
}: {
  label: string;
  lead?: ReactNode;
  stats?: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className="mx-auto grid max-w-[1328px] gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-4"
    >
      {lead && (
        <div
          className={`flex flex-col justify-between gap-6 rounded-[24px] bg-panel card-edge p-6 md:rounded-[28px] md:p-8 ${
            stats ? "md:row-span-2" : "md:col-span-3"
          }`}
        >
          {lead}
        </div>
      )}
      {stats && (
        <div
          className={`grid grid-cols-2 gap-3 md:row-span-2 md:gap-4 ${lead ? "md:col-span-2" : "md:col-span-3"}`}
        >
          {stats}
        </div>
      )}
    </section>
  );
}

/** The days left, big: and an advent strip of the last 24 days. */
export function Countdown({ countdown }: { countdown?: string }) {
  const t = useT();
  const days = daysLeft(countdown);
  // counts down from the start of the advent strip (24) to today in 0.6s; the digits roll on their own quick spring
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(() => (reduce ? (days ?? 0) : Math.max(24, days ?? 0)));
  useEffect(() => {
    if (days === null) return;
    if (reduce) return setShown(days);
    const count = animate(Math.max(24, days), days, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => count.stop();
  }, [days, reduce]);
  if (days === null) return null;
  const date = countdownDate(countdown).toLocaleDateString(t.locale, {
    day: "numeric",
    month: "long",
  });
  // the strip covers the last 24 days: passed days fill in, today is the orange one
  const passed = Math.max(0, 24 - days - 1);
  return (
    <div className="col-span-2 flex flex-col gap-3 rounded-[28px] bg-panel card-edge p-5 md:p-6">
      {/* both trimmed to the baseline, so the one-line label sits on the number's baseline */}
      <div className="flex items-end gap-2.5">
        <p className="display text-[3rem] leading-none tabular-nums [text-box:trim-both_cap_alphabetic]">
          <SlidingNumber
            number={shown}
            initiallyStable
            transition={{ stiffness: 500, damping: 40, mass: 0.4 }}
            aria-hidden
          />
          <span className="sr-only">{days}</span>
        </p>
        <p className="whitespace-nowrap text-muted-foreground [text-box:trim-both_cap_alphabetic]">
          {days === 0 ? t.today : t.daysWord(days)} {t.untilDate(date)}
        </p>
        <TreeDoodle aria-hidden className="rough ml-auto -my-2 size-12 shrink-0 origin-bottom animate-sway self-center motion-reduce:animate-none" />
      </div>
      <ol
        aria-label={days === 0 ? t.today : t.daysLeft(days)}
        className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1"
      >
        {Array.from({ length: 24 }, (_, i) => (
          <motion.li
            key={i}
            aria-hidden
            // the dots pop in one by one, an advent calendar opening up
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.1 + i * 0.025 }}
            className="aspect-square"
          >
            <span
              className={`block size-full rounded-[4px] ${
                i < passed
                  ? "bg-past"
                  : i === passed && days < 24
                    ? "animate-beat bg-orange motion-reduce:animate-none"
                    : "bg-ink/12"
              }`}
            />
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/**
 * The home screen before anyone is on the list: no card, just the clock and the question straight on the canvas,
 * and the one action, centred in the space above the nav bar.
 */
export function Welcome({
  onAdd,
  countdown,
  lang,
  onLang,
}: {
  onAdd: () => void;
  countdown?: string;
  lang: Lang;
  onLang: (lang: Lang) => void;
}) {
  const t = useT();
  const days = daysLeft(countdown);
  return (
    <section className="mx-auto flex min-h-[calc(100dvh-7.5rem-env(safe-area-inset-bottom)-env(safe-area-inset-top))] duo-open:min-h-[calc(100dvh-1.5rem-env(safe-area-inset-top))] max-w-xl flex-col items-center justify-center gap-6 text-center">
      <span className="relative">
        <GiftDoodle aria-hidden className="rough size-24 -rotate-6 animate-float motion-reduce:animate-none" />
        <Sparkle aria-hidden className="rough absolute -top-1 -right-6 size-5 animate-twinkle text-highlight motion-reduce:animate-none" />
      </span>
      {/* shrinks on narrow screens so the question always fits on two lines: its longest Czech line is about 5.2em wide */}
      <h2 className="display text-[min(3.5rem,calc((100vw-2rem)/6))] leading-[0.94] text-balance">
        {days !== null && (
          <span className="block text-highlight">{days === 0 ? t.today : t.daysLeft(days)}.</span>
        )}
        {t.leadQuestion}
      </h2>
      <p className="max-w-xs text-balance text-muted-foreground">{t.welcomeBody}</p>
      <button type="button" onClick={onAdd} className="capsule pop bg-orange text-paper">
        <PersonPlusDoodle className="rough-sm size-6" /> {t.addPerson}
      </button>
      {/* a first visit may land in the wrong language: switch it here, before digging into settings */}
      <div role="radiogroup" aria-label={t.language} className="flex gap-1 text-sm">
        {LANGS.map((code) => (
          <button
            key={code}
            type="button"
            role="radio"
            aria-checked={lang === code}
            lang={code}
            onClick={() => onLang(code)}
            className={`capsule h-9 px-3 ${lang === code ? "bg-ink/8 text-ink" : "text-muted-foreground hover:text-ink"}`}
          >
            {DICTS[code].languageName}
          </button>
        ))}
      </div>
    </section>
  );
}

/** An empty page: the picture, then the words, centred in the space between the page title and the nav bar, like the empty home. */
export function EmptyState({ Icon, title, body }: { Icon: typeof GiftDoodle; title?: string; body: string }) {
  return (
    <div className="flex min-h-[calc(100dvh-16rem-env(safe-area-inset-bottom))] flex-col items-center justify-center gap-4 text-center">
      <Icon aria-hidden className="rough size-16 text-ink" />
      <div className="flex flex-col items-center gap-1">
        {title && <p className="font-medium text-balance">{title}</p>}
        <p className="max-w-xs text-balance text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}

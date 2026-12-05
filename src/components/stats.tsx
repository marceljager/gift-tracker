import type { ReactNode } from "react";
import { ChartDoodle, CheckDoodle, Squiggle } from "@/components/naive";
import { useT } from "@/lib/i18n";
import { EmptyState, Money } from "@/components/overview";
import { Avatar } from "@/components/packages";
import { usePrices } from "@/lib/settings";
import { kc, totals, type Person } from "@/lib/gifts";

const panel = "rounded-[32px] bg-panel card-edge p-5 md:rounded-[40px] md:p-8";

/**
 * Where the whole list stands: the three steps with how many gifts sit at each, then everyone with one dot per gift
 * (the same pips as a person's Sorted card), least done first. Money only when prices are on, quiet, last.
 */
export function Stats({ people, onOpen }: { people: Person[]; onOpen: (person: Person) => void }) {
  const t = useT();
  const prices = usePrices();
  const gifts = people.flatMap((p) => p.gifts);
  if (!gifts.length)
    return <EmptyState Icon={ChartDoodle} title={t.statsEmptyTitle} body={t.statsEmpty} />;

  const all = totals(gifts);
  const at = (step: string) => gifts.filter((g) => g.step === step).length;
  const stops = [
    { n: at("idea"), label: t.barToBuy, dot: "size-3 rounded-full border-2 border-ink/50 bg-panel" },
    { n: at("bought"), label: t.barOnTheWay, dot: "size-3 rounded-full bg-ink" },
    { n: at("received"), label: t.barHome, home: true },
  ];
  // the ones that still need you come first; finished people sink to the bottom
  const done = (p: Person) => (p.gifts.length ? p.gifts.filter((g) => g.step === "received").length / p.gifts.length : 0);
  const rows = [...people].sort((a, b) => done(a) - done(b) || a.name.localeCompare(b.name));

  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Section id="stat-progress" title={t.progress}>
          {/* the steps as a line of stops, like the tracker on a gift: what is waiting at each */}
          <ol className="relative mt-6 grid grid-cols-3">
            <span aria-hidden className="absolute top-3 right-[16.6%] left-[16.6%] h-0.5 -translate-y-1/2 bg-ink/20" />
            {stops.map(({ n, label, dot, home }) => (
              <li key={label} className="relative flex flex-col items-center gap-2 text-center">
                <span aria-hidden className="grid h-6 place-items-center">
                  {home ? (
                    <span className="keep-tone grid size-6 place-items-center rounded-full bg-violet text-paper">
                      <CheckDoodle className="size-4" />
                    </span>
                  ) : (
                    <span className={dot} />
                  )}
                </span>
                <span className={`display stat-number tabular-nums ${home && n ? "text-violet" : ""}`}>{n}</span>
                <span className="text-sm text-muted-foreground">{label}</span>
              </li>
            ))}
          </ol>
        </Section>

        {prices && all.planned > 0 && <Money spent={all.spent} planned={all.planned} />}
      </div>

      <Section id="stat-people" title={t.statPeople}>
        <ul className="mt-4">
          {rows.map((person) => {
            const home = person.gifts.filter((g) => g.step === "received").length;
            const sum = totals(person.gifts);
            // one pip per gift, in step order: home solid, on the way half, an idea only a ring
            const order = { received: 0, bought: 1, idea: 2 } as const;
            const pips = [...person.gifts].sort((a, b) => order[a.step] - order[b.step]);
            return (
              <li key={person.id} className="border-b-[1.5px] border-dotted border-ink last:border-b-0">
                <button
                  type="button"
                  onClick={() => onOpen(person)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-[16px] py-3 text-left outline-none transition-colors duration-100 hover:text-orange"
                >
                  <Avatar person={person} />
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="line-clamp-2 text-lg leading-snug font-medium wrap-break-word">{person.name}</span>
                    {pips.length ? (
                      <span aria-hidden className="flex flex-wrap gap-1">
                        {pips.map((g) => (
                          <span
                            key={g.id}
                            className={`size-2.5 rounded-full border-[1.5px] border-ink ${
                              g.step === "received" ? "bg-ink" : g.step === "bought" ? "bg-ink/40" : ""
                            }`}
                          />
                        ))}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">{t.noIdeasYet}</span>
                    )}
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-0.5 tabular-nums">
                    {pips.length > 0 && (
                      <span className="flex items-center gap-1.5 font-medium">
                        {/* everyone's gifts home: the count earns the check */}
                        {home === pips.length && (
                          <span aria-hidden className="keep-tone grid size-5 place-items-center rounded-full bg-violet text-paper">
                            <CheckDoodle className="size-3.5" />
                          </span>
                        )}
                        <span className="sr-only">{t.barHome}: </span>
                        {home}/{pips.length}
                      </span>
                    )}
                    {prices && sum.planned > 0 && (
                      <span className="text-sm text-muted-foreground">
                        {t.spentOfKc(kc(sum.spent), kc(sum.planned))}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={panel}>
      <h2 id={id} className="display compact-heading text-title">
        <span className="relative">
          {title}
          <Squiggle />
        </span>
      </h2>
      {children}
    </section>
  );
}

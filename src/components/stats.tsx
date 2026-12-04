import type { ReactNode } from "react";
import {
  ChartDoodle,
  GiftDoodle,
  GlobeDoodle,
  PinDoodle,
  ScissorsDoodle,
} from "@/components/naive";
import { useT } from "@/lib/i18n";
import { EmptyState } from "@/components/overview";
import { usePrices } from "@/lib/settings";
import { kc, totals, type Gift, type Person } from "@/lib/gifts";

/** A quiet look back at the whole list: how much, for whom, and from where. */
export function Stats({ people }: { people: Person[] }) {
  const t = useT();
  const prices = usePrices();
  const gifts = people.flatMap((p) => p.gifts);
  if (!gifts.length)
    return (
      <EmptyState Icon={ChartDoodle} title={t.statsEmptyTitle} body={t.statsEmpty} />
    );

  const all = totals(gifts);
  const rows = people
    .map((person) => ({ person, ...totals(person.gifts) }))
    .sort((a, b) => b.planned - a.planned);
  const top = Math.max(...rows.map((r) => r.planned), 1);
  const sources = [
    // only gifts that say where they come from; one with no link, shop or craft is left out
    {
      label: t.online,
      n: gifts.filter((g) => g.link && !g.craft).length,
      Icon: GlobeDoodle,
      fill: "bg-violet",
    },
    {
      label: t.aShop,
      n: gifts.filter((g) => g.place && !g.link && !g.craft).length,
      Icon: PinDoodle,
      fill: "bg-violet/50",
    },
    {
      label: t.handmade,
      n: gifts.filter((g) => g.craft).length,
      Icon: ScissorsDoodle,
      fill: "bg-violet/20",
    },
  ];
  const biggest = people
    .flatMap((person) => person.gifts.map((gift) => ({ person, gift })))
    .filter(({ gift }) => gift.price != null)
    .sort((a, b) => (b.gift.price ?? 0) - (a.gift.price ?? 0))[0] as
    { person: Person; gift: Gift } | undefined;

  return (
    <div className="flex flex-col gap-9">
      <dl className="grid grid-cols-2 gap-3">
        <Tile label={t.statPeople} value={people.length} />
        <Tile label={t.statGifts} value={gifts.length} />
        {prices && (
          <>
            <Tile label={t.statSpent} value={kc(all.spent)} unit="Kč" />
            <Tile
              label={t.statAverage}
              value={people.length ? kc(all.planned / people.length) : "–"}
              unit={people.length ? "Kč" : undefined}
            />
          </>
        )}
      </dl>

      {prices && all.planned > 0 && (
        <Section title={t.byPerson}>
          <ul className="flex flex-col gap-4">
            {rows.map(({ person, spent, planned }) => (
              <li key={person.id} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium">{person.name}</span>
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {planned ? t.spentOfKc(kc(spent), kc(planned)) : t.noPrice}
                  </span>
                </div>
                {/* planned is the track, spent fills it; widths share one scale so people compare */}
                <div
                  role="meter"
                  aria-label={person.name}
                  aria-valuemin={0}
                  aria-valuemax={planned}
                  aria-valuenow={spent}
                  className="rough-sm h-2 rounded-full"
                >
                  <div
                    className="h-full overflow-hidden rounded-full bg-ink/15"
                    style={{ width: `${(planned / top) * 100}%` }}
                  >
                    <div
                      className="h-full rounded-full bg-violet"
                      style={{
                        width: planned ? `${(spent / planned) * 100}%` : 0,
                      }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {sources.some((s) => s.n) && (
        <Section title={t.whereFrom}>
          <ul aria-label={t.whereFrom} className="flex gap-1.5 tabular-nums">
            {sources.map(
              ({ label, n, Icon, fill }) =>
                n > 0 && (
                  <li
                    key={label}
                    className="flex min-w-fit basis-0 flex-col gap-2.5"
                    style={{ flexGrow: n }}
                  >
                    <span
                      aria-hidden
                      className={`rough-sm h-2.5 rounded-full ${fill}`}
                    />
                    <span className="flex items-center gap-1.5 pr-2 whitespace-nowrap text-muted-foreground">
                      <Icon aria-hidden className="size-4" />
                      <span className="display text-xl leading-none text-ink">
                        {n}
                      </span>
                      {label}
                    </span>
                  </li>
                ),
            )}
          </ul>
        </Section>
      )}

      {prices && biggest && (
        <Section title={t.biggestGift}>
          <div className="flex items-center gap-4 rounded-[24px] bg-panel card-edge p-5">
            <GiftDoodle
              aria-hidden
              className="rough size-12 shrink-0 -rotate-6 text-ink"
            />
            <div className="min-w-0">
              <p className="truncate font-medium">{biggest.gift.name}</p>
              <p className="text-sm text-muted-foreground">
                {t.forWhom(biggest.person.name)} · {kc(biggest.gift.price ?? 0)}{" "}
                Kč
              </p>
            </div>
          </div>
        </Section>
      )}
    </div>
  );
}

function Tile({
  label,
  value,
  unit,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-[24px] bg-panel card-edge p-5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="flex items-baseline gap-1.5 whitespace-nowrap">
        <span className="display stat-number tabular-nums">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="display text-2xl leading-none text-title">{title}</h2>
      {children}
    </section>
  );
}

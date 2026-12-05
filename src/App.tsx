import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number";
import { PlusButton } from "@/components/plus-button";
import {
  ReducedMotionConfig,
  spring,
  transition,
  useTempoTransition,
} from "@animate-ui/react/utils/motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SlidersDoodle as Settings2, TrashDoodle as Trash2 } from "@/components/naive";
import { loadSettings, PricesContext, saveSettings } from "@/lib/settings";
import { DICTS, LangContext } from "@/lib/i18n";
import { Countdown, Overview, Progress, Welcome } from "@/components/overview";
import { Shopping, parcelsOf, toBuyOf } from "@/components/packages";
import { Stats } from "@/components/stats";
import {
  PEOPLE_GRID,
  PersonCard,
  GLASS,
  PersonHero,
  PersonPage,
  PersonMenu,
} from "@/components/person-card";
import {
  AddChooser,
  GiftSheet,
  PersonSheet,
  SettingsPanel,
  type GiftSheetState,
  type PersonSheetState,
} from "@/components/sheets";
import {
  BagDoodle,
  BoxDoodle,
  BulbDoodle,
  ChartDoodle,
  HomeDoodle,
  RoughFilters,
  SnowDoodle,
  Snowfall,
  Sparkle,
  Squiggle,
  TreeDoodle,
  TruckDoodle,
} from "@/components/naive";
import { load, loadPhotos, save, totals, type Gift, type Person } from "@/lib/gifts";

// on the open Duo the vertical nav sits under the status column (64pt bar, 16pt from the edge, centred on it), so content keeps 96pt clear there
const wrap =
  "mx-auto w-full max-w-[1440px] px-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-14 duo:pr-[96px]!";

// The app restores each screen's scroll itself; the browser's own restore on back would scroll the leaving page first.
history.scrollRestoration = "manual";

// A person's page lives at #/p/<id> and settings at #/settings, so the phone's back gesture returns to the list.
const idFromHash = () =>
  location.hash.startsWith("#/p/")
    ? decodeURIComponent(location.hash.slice(4))
    : undefined;
// The tab pages, in the bottom bar's order: moving right along the bar slides in from the right.
const PAGES = ["stats", "packages", "settings"] as const;
type Page = (typeof PAGES)[number];
const pageFromHash = () =>
  PAGES.find((page) => location.hash === `#/${page}`);
// How deep a screen sits; the push direction follows it (deeper slides in from the right).
const DEPTH: Record<string, number> = { list: 0, stats: 2, packages: 3, settings: 4 };
const depthOf = (screen: string) => DEPTH[screen] ?? 1;

const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/**
 * The person page either fits the screen and does not scroll at all, or scrolls at least far enough for its header to
 * shrink all the way into the compact pill; a page only a little too tall would otherwise stop with the header half shrunk.
 */
function FitOrCollapse({ travel, children }: { travel: number; children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [minHeight, setMinHeight] = useState<number>();
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () => {
      const root = el.closest<HTMLElement>("[data-page-root]");
      const pad = root ? parseFloat(getComputedStyle(root).paddingBottom) : 0;
      const view = window.innerHeight;
      setMinHeight(el.offsetHeight + pad > view ? view + travel - pad : undefined);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [travel]);
  return (
    <div style={{ minHeight }}>
      <div ref={inner}>{children}</div>
    </div>
  );
}

function Screen() {
  const [people, setPeople] = useState<Person[]>(load);
  const [heroTravel, setHeroTravel] = useState(0);
  useEffect(() => save(people), [people]);
  // photos come from IndexedDB a moment after the list; photos older versions kept in the list stay until saved over
  useEffect(() => {
    loadPhotos().then((photos) =>
      setPeople((all) => all.map((p) => (photos[p.id] ? { ...p, photo: photos[p.id] } : p))),
    );
  }, []);

  const [giftSheet, setGiftSheet] = useState<GiftSheetState>({
    open: false,
    personId: "",
    personName: "",
    nonce: 0,
  });
  const [adding, setAdding] = useState(false);
  const [personSheet, setPersonSheet] = useState<PersonSheetState>({
    open: false,
    nonce: 0,
  });
  const [removing, setRemoving] = useState<Person>();
  const [removeOpen, setRemoveOpen] = useState(false);
  const [settings, setSettings] = useState(loadSettings);
  useLayoutEffect(() => {
    saveSettings(settings);
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.lang;
    // the browser chrome matches the canvas of the chosen theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        getComputedStyle(document.documentElement)
          .getPropertyValue("--canvas")
          .trim(),
      );
  }, [settings]);

  const move = useTempoTransition(spring.reflow);
  const fade = useTempoTransition(transition.fade);

  const gifts = people.flatMap((p) => p.gifts);
  const { received, count } = totals(gifts);
  const missing = people.filter((p) => !p.gifts.length);
  // Same order as the person page: who still needs buying for, then who only waits, then who is done.
  const groups = {
    empty: missing,
    needs: people.filter((p) => p.gifts.some((g) => g.step === "idea")),
    waiting: people.filter(
      (p) =>
        p.gifts.length &&
        !p.gifts.some((g) => g.step === "idea") &&
        p.gifts.some((g) => g.step === "bought"),
    ),
    done: people.filter(
      (p) => p.gifts.length && p.gifts.every((g) => g.step === "received"),
    ),
  };
  const rowMotion = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { ...move, opacity: fade } },
    exit: { opacity: 0, scale: 0.96, transition: fade },
    transition: move,
  };
  const toBuy = gifts.filter((g) => g.step === "idea").length;

  const editGifts = (personId: string, change: (gifts: Gift[]) => Gift[]) =>
    setPeople((all) =>
      all.map((p) =>
        p.id === personId ? { ...p, gifts: change(p.gifts) } : p,
      ),
    );

  const openGift = (person: Person, gift?: Gift) =>
    setGiftSheet((s) => ({
      open: true,
      personId: person.id,
      personName: person.name,
      gift,
      nonce: s.nonce + 1,
    }));
  const openPerson = (person?: Person) =>
    setPersonSheet((s) => ({
      open: true,
      id: person?.id,
      name: person?.name,
      photo: person?.photo,
      face: person?.face,
      nonce: s.nonce + 1,
    }));
  const [openId, setOpenId] = useState(idFromHash);
  const [page, setPage] = useState<Page | undefined>(pageFromHash);
  const listScroll = useRef(0);
  useEffect(() => {
    const onHash = () => {
      setOpenId(idFromHash());
      setPage(pageFromHash());
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const current = people.find((p) => p.id === openId);

  const screen = page ?? current?.id ?? "list";
  // Each screen we open ourselves records its depth in history.state, so back and home stay inside the app.
  const goTo = (hash: string) => {
    if (screen === "list") listScroll.current = window.scrollY;
    history.pushState({ depth: (history.state?.depth ?? 0) + 1 }, "", hash);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };
  const openPage = (id: string) => goTo(`#/p/${encodeURIComponent(id)}`);
  // a tab replaces another tab instead of stacking on it, so back always leads out of the tabs
  const openTab = (to: Page) => {
    if (page === to) return;
    if (!page) return goTo(`#/${to}`);
    history.replaceState(history.state, "", `#/${to}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };
  const parcels = parcelsOf(people);
  // the shopping tab's badge counts what is still to buy: that is the errand; parcels only wait
  const shopCount = toBuyOf(people).filter(({ gift }) => !gift.craft).length;
  const editGift = (personId: string, giftId: string, fields: Partial<Gift>) =>
    editGifts(personId, (gifts) =>
      gifts.map((g) => (g.id === giftId ? { ...g, ...fields } : g)),
    );
  // Which way the screens push, and how far to shift the leaving one so it stays put while the window scrolls to the new one.
  const nav = useRef({ screen, dir: 1, shift: 0 });
  const loaded = useRef(false);
  useEffect(() => { loaded.current = true; }, []);
  if (nav.current.screen !== screen) {
    const to = screen === "list" ? listScroll.current : 0;
    nav.current = {
      screen,
      dir: Math.sign(depthOf(screen) - depthOf(nav.current.screen)) || 1,
      shift: to - window.scrollY,
    };
  }
  useLayoutEffect(() => {
    window.scrollTo({ top: nav.current.shift + window.scrollY });
  }, [screen]);
  // a little under critical damping: the screens overshoot a few pixels and settle back, a soft rubber band
  const slide = useTempoTransition({
    type: "spring",
    stiffness: 300,
    damping: 26,
  });

  // back one screen; home unwinds every screen we pushed. A deep-linked page has none, so it is replaced by the list.
  const back = () => (history.state?.depth ? history.back() : home());
  const home = () => {
    const depth = history.state?.depth ?? 0;
    if (depth) return history.go(-depth);
    history.replaceState(null, "", location.pathname + location.search);
    setOpenId(undefined);
    setPage(undefined);
  };

  const t = DICTS[settings.lang];
  return (
    <LangContext.Provider value={t}>
    <PricesContext.Provider value={settings.prices}>
    <div data-page-root className="min-h-dvh overflow-x-clip pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <RoughFilters />
      <Snowfall />
      <main className="grid">
        {/* Both screens share one grid cell and slide as a pair: the person page lives to the right of the list. */}
        {/* no initial={false} here: it would also mute every widget's entrance on first load; only the page skips its slide */}
        <AnimatePresence custom={nav.current}>
          <motion.div
            key={screen}
            custom={nav.current}
            variants={push}
            initial={loaded.current ? "enter" : false}
            animate="center"
            exit="exit"
            transition={{ x: slide, y: { duration: 0 } }}
            className="relative col-start-1 row-start-1 min-w-0"
          >
            {screen === "list" && <h1 className="sr-only">{t.appTitle}</h1>}
            {page ? (
              // tab pages: the nav bar is the way back, so no back button
              <div className={`${wrap} pt-[calc(max(0.75rem,env(safe-area-inset-top))+1.5rem)]`}>
                <div className="mx-auto flex max-w-[1328px] flex-col gap-8">
                  <h1 className="display section-heading text-title">
                    {{ stats: t.stats, packages: t.shopping, settings: t.settings }[page]}
                  </h1>
                  {page === "stats" ? (
                    <Stats people={people} onOpen={(person) => openPage(person.id)} />
                  ) : page === "settings" ? (
                    <SettingsPanel settings={settings} onChange={setSettings} />
                  ) : (
                    <Shopping
                      people={people}
                      onBuy={({ person, gift }) => editGift(person.id, gift.id, { step: "bought" })}
                      onGot={({ person, gift }) => editGift(person.id, gift.id, { step: "received" })}
                      onOpen={({ person, gift }) => openGift(person, gift)}
                      onNote={({ person, gift }, parcelNote) =>
                        editGift(person.id, gift.id, { parcelNote })
                      }
                      onStep={({ person, gift }, step) => editGift(person.id, gift.id, { step })}
                    />
                  )}
                </div>
              </div>
            ) : current ? (
              <FitOrCollapse travel={heroTravel}>
                <PersonHero
                  person={current}
                  onTravel={setHeroTravel}
                  onBack={back}
                  onEdit={() => openPerson(current)}
                  onRename={(name) =>
                    setPeople((all) => all.map((p) => (p.id === current.id ? { ...p, name } : p)))
                  }
                  menu={
                    <PersonMenu
                      person={current}
                      onRename={() => openPerson(current)}
                      onRemove={() => {
                        setRemoving(current);
                        setRemoveOpen(true);
                      }}
                    />
                  }
                />
                {/* no bottom padding of its own: the page root already keeps the nav clear */}
                <div className={`${wrap} pt-3 md:pt-4`}>
                  <PersonPage
                    person={current}
                    onAddGift={() => openGift(current)}
                    onEditGift={(gift) => openGift(current, gift)}
                    onStep={(giftId, step) =>
                      editGifts(current.id, (gifts) =>
                        gifts.map((g) =>
                          g.id === giftId ? { ...g, step } : g,
                        ),
                      )
                    }
                  />
                </div>
              </FitOrCollapse>
            ) : (
              <>
                <div className={`${wrap} pt-[max(0.75rem,env(safe-area-inset-top))]`}>
                  {people.length === 0 ? (
                    <Welcome
                      onAdd={() => openPerson()}
                      countdown={settings.countdown}
                      lang={settings.lang}
                      onLang={(lang) => setSettings({ ...settings, lang })}
                    />
                  ) : (
                  <Overview
                    label={t.overview}
                    stats={
                      count > 0 && (
                        <>
                          <Progress
                            number={
                              <>
                                <SlidingNumber number={toBuy} aria-hidden />
                                <span className="sr-only">{toBuy}</span>
                              </>
                            }
                            people={groups.needs.length}
                            idea={toBuy}
                            bought={count - toBuy - received}
                            received={received}
                          />
                          <Countdown countdown={settings.countdown} />
                        </>
                      )
                    }
                  />
                  )}
                </div>

                {people.length > 0 && (
                  <section
                    aria-label={t.people}
                    className="relative isolate pt-12 pb-6 md:pt-16"
                  >
                    <div className={wrap}>
                      <div className="mx-auto max-w-[1328px]">
                        <LayoutGroup>
                          {/* No ideas at all needs me most, then people with ideas still to buy. */}
                          {LOUD.filter(
                            ({ key }) => key === "needs" || groups[key].length,
                          ).map(({ key, title, icon: Icon }, i) => (
                            <section
                              key={key}
                              aria-labelledby={key}
                              className={i ? "mt-10" : ""}
                            >
                              <div className="flex items-center gap-4">
                                <h2
                                  id={key}
                                  className="display compact-heading flex items-center gap-2 text-title"
                                >
                                  <Icon
                                    aria-hidden
                                    className="rough-sm size-[0.8em] shrink-0"
                                    strokeWidth={2.5}
                                  />
                                  <span className="relative">
                                    {t[title]}
                                    <Squiggle />
                                  </span>
                                  {groups[key].length > 0 && " "}
                                  {groups[key].length > 0 && (
                                    <span className="text-muted-foreground tabular-nums">
                                      {groups[key].length}
                                    </span>
                                  )}
                                </h2>
                                {i === 0 && (
                                  <span
                                    aria-hidden
                                    className="rough-sm ml-auto flex items-start gap-1.5 text-ink/35"
                                  >
                                    <Sparkle className="mt-3 size-4" />
                                    <SnowDoodle className="size-7 rotate-12" />
                                  </span>
                                )}
                              </div>
                              {groups[key].length ? (
                                <ul
                                  className={`mt-6 grid gap-3 md:gap-4 ${PEOPLE_GRID}`}
                                >
                                  <AnimatePresence
                                    mode="popLayout"
                                    initial={false}
                                  >
                                    {groups[key].map((person) => (
                                      <motion.li
                                        key={person.id}
                                        layoutId={`person-${person.id}`}
                                        {...rowMotion}
                                      >
                                        <PersonCard
                                          person={person}
                                          onOpen={() => openPage(person.id)}
                                          onAddIdea={
                                            key === "empty"
                                              ? () => openGift(person)
                                              : undefined
                                          }
                                        />
                                      </motion.li>
                                    ))}
                                  </AnimatePresence>
                                </ul>
                              ) : (
                                <div className="mt-6 flex items-center gap-4 text-muted-foreground">
                                  <TreeDoodle className="rough h-24 w-auto shrink-0 text-ink" />
                                  <p className="body-lead">
                                    {t.nothingLeft}
                                  </p>
                                </div>
                              )}
                            </section>
                          ))}
                          {QUIET.map(({ key, title, icon: Icon }) =>
                            groups[key].length ? (
                              <section
                                key={key}
                                aria-labelledby={key}
                                className="mt-10"
                              >
                                <h3
                                  id={key}
                                  className="display flex items-center gap-2 text-2xl leading-none text-muted-foreground"
                                >
                                  <Icon
                                    aria-hidden
                                    className="rough-sm size-6"
                                    strokeWidth={2.5}
                                  />
                                  {t[title]}{" "}
                                  <span className="tabular-nums">
                                    {groups[key].length}
                                  </span>
                                </h3>
                                <ul
                                  className={`mt-4 grid gap-3 md:gap-4 ${PEOPLE_GRID}`}
                                >
                                  <AnimatePresence
                                    mode="popLayout"
                                    initial={false}
                                  >
                                    {groups[key].map((person) => (
                                      <motion.li
                                        key={person.id}
                                        layoutId={`person-${person.id}`}
                                        {...rowMotion}
                                      >
                                        <PersonCard
                                          person={person}
                                          onOpen={() => openPage(person.id)}
                                          quiet
                                        />
                                      </motion.li>
                                    ))}
                                  </AnimatePresence>
                                </ul>
                              </section>
                            ) : null,
                          )}
                        </LayoutGroup>
                      </div>
                    </div>
                  </section>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating tab bar, inset 10px: a touch wider than the 16px content column. home, add a person, settings. Radius 32 = 24 (buttons) + 8 (padding).
          On an open iPhone Duo run from the home screen it stands upright in the bottom right corner, under the status column,
          clear of the centred home bar, so it can drop below the 34pt safe strip. */}
      {/* tucked away below the screen on a person page, where the back button leads home */}
      <motion.nav
        aria-label={t.appTitle}
        inert={!!current && !page}
        initial={false}
        animate={{ y: current && !page ? "160%" : 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 38 }}
        className={`fixed inset-x-2.5 bottom-[max(0.625rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-sm duo:bottom-12 duo:left-auto duo:right-4 duo:w-auto duo:flex-col duo:gap-2 items-center justify-between p-2 text-ink ${GLASS}`}
      >
        <button
          type="button"
          aria-label={t.home}
          aria-current={screen === "list" ? "page" : undefined}
          onClick={() =>
            screen === "list"
              ? window.scrollTo({ top: 0, behavior: "smooth" })
              : home()
          }
          className={`grid h-12 w-16 place-items-center duo:w-12 rounded-[24px] transition-colors duration-100 hover:bg-ink/10 ${screen === "list" ? "bg-ink/10" : "text-ink/55"}`}
        >
          <HomeDoodle className="size-6" />
        </button>
        <button
          type="button"
          aria-label={t.stats}
          aria-current={page === "stats" ? "page" : undefined}
          onClick={() => openTab("stats")}
          className={`grid h-12 w-16 place-items-center duo:w-12 rounded-[24px] transition-colors duration-100 hover:bg-ink/10 hover:text-ink ${page === "stats" ? "bg-ink/10" : "text-ink/55"}`}
        >
          <ChartDoodle className="size-6" />
        </button>
        <PlusButton
          aria-label={people.length ? t.addSomething : t.addPersonTitle}
          // with nobody on the list yet a gift has no one to go to, so the plus adds a person straight away
          onClick={() => (people.length ? setAdding(true) : openPerson())}
          className="size-12 rounded-[24px]"
        />
        <button
          type="button"
          aria-label={[t.shopping, shopCount && t.ideasLeft(shopCount), parcels.length && `${parcels.length} ${t.barOnTheWay}`]
            .filter(Boolean)
            .join(", ")}
          aria-current={page === "packages" ? "page" : undefined}
          onClick={() => openTab("packages")}
          className={`relative grid h-12 w-16 place-items-center duo:w-12 rounded-[24px] transition-colors duration-100 hover:bg-ink/10 hover:text-ink ${page === "packages" ? "bg-ink/10" : "text-ink/55"}`}
        >
          <BagDoodle className="size-6" />
          {shopCount > 0 && (
            <span
              aria-hidden
              className="absolute top-1 right-2.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-orange px-1 text-[11px] leading-none font-semibold text-paper tabular-nums"
            >
              {shopCount}
            </span>
          )}
        </button>
        <button
          type="button"
          aria-label={t.settings}
          aria-current={page === "settings" ? "page" : undefined}
          onClick={() => openTab("settings")}
          className={`grid h-12 w-16 place-items-center duo:w-12 rounded-[24px] transition-colors duration-100 hover:bg-ink/10 hover:text-ink ${page === "settings" ? "bg-ink/10" : "text-ink/55"}`}
        >
          <Settings2 className="size-6" />
        </button>
      </motion.nav>

      <AddChooser
        open={adding}
        people={people}
        onClose={() => setAdding(false)}
        onGift={(person) => {
          setAdding(false);
          openGift(person);
        }}
        onPerson={() => {
          setAdding(false);
          openPerson();
        }}
      />

      <GiftSheet
        state={giftSheet}
        onClose={() => setGiftSheet((s) => ({ ...s, open: false }))}
        onSave={(data) => {
          const { personId, gift } = giftSheet;
          editGifts(personId, (gifts) =>
            gift
              ? gifts.map((g) => (g.id === gift.id ? { ...data, id: g.id } : g))
              : [...gifts, { ...data, id: newId() }],
          );
          // adding ends on its own "added" step; only an edit closes here
          if (gift) setGiftSheet((s) => ({ ...s, open: false }));
        }}
        onDelete={() => {
          const { personId, gift } = giftSheet;
          editGifts(personId, (gifts) =>
            gifts.filter((g) => g.id !== gift?.id),
          );
          setGiftSheet((s) => ({ ...s, open: false }));
        }}
      />

      <PersonSheet
        state={personSheet}
        onClose={() => setPersonSheet((s) => ({ ...s, open: false }))}
        onSave={(name, photo, idea, face) => {
          const { id } = personSheet;
          setPeople((all) =>
            id
              ? all.map((p) => (p.id === id ? { ...p, name, photo, face } : p))
              : [
                  ...all,
                  {
                    id: newId(),
                    name,
                    photo,
                    face,
                    gifts: idea
                      ? [{ id: newId(), name: idea, step: "idea" }]
                      : [],
                  },
                ],
          );
          // adding ends on its own "on your list" step; only an edit closes here
          if (id) setPersonSheet((s) => ({ ...s, open: false }));
        }}
      />

      <AlertDialog open={removeOpen} onOpenChange={setRemoveOpen}>
        <AlertDialogContent className="rounded-[32px] border-0 bg-panel p-8 ring-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="display text-[2.5rem] leading-none">
              {t.removeTitle(removing?.name ?? "")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {t.removeBody(removing?.gifts.length ?? 0)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
            <AlertDialogCancel className="capsule dotted h-12 border-ink bg-transparent hover:bg-canvas">
              {t.keep}
            </AlertDialogCancel>
            <AlertDialogAction
              className="capsule pop h-12 bg-ink! text-paper"
              onClick={() => {
                setPeople((all) => all.filter((p) => p.id !== removing?.id));
                if (removing?.id === openId) back();
              }}
            >
              <Trash2 className="size-4" /> {t.remove}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    </PricesContext.Provider>
    </LangContext.Provider>
  );
}

const LOUD = [
  { key: "empty", title: "needsIdea", icon: BulbDoodle },
  { key: "needs", title: "stillToBuyFor", icon: BagDoodle },
] as const;
const QUIET = [
  { key: "waiting", title: "boughtOnTheWay", icon: TruckDoodle },
  { key: "done", title: "allHome", icon: BoxDoodle },
] as const;

type Nav = { dir: number; shift: number };
const push = {
  enter: ({ dir }: Nav) => ({ x: `${dir * 100}%` }),
  center: { x: 0, y: 0 },
  exit: ({ dir, shift }: Nav) => ({ x: `${dir * -100}%`, y: shift }),
};

export default function App() {
  return (
    <ReducedMotionConfig>
      <Screen />
    </ReducedMotionConfig>
  );
}

/**
 * Naive layer: hand-drawn doodles with a misregistered flat fill, wobbled by one SVG filter.
 * Experimental direction: everything lives here plus the `.rough` utilities in index.css.
 */
import type { SVGProps } from "react";

type Doodle = SVGProps<SVGSVGElement>;

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Mount once: the wobble every `.rough` element borrows. */
export function RoughFilters() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter id="rough">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.035"
          numOctaves="2"
          seed="4"
        />
        <feDisplacementMap in="SourceGraphic" scale="4" />
      </filter>
      <filter id="rough-sm">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.08"
          numOctaves="1"
          seed="2"
        />
        <feDisplacementMap in="SourceGraphic" scale="1.6" />
      </filter>
    </svg>
  );
}

export function GiftDoodle(props: Doodle) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden {...props}>
      {/* flat fill printed slightly off the line */}
      <path d="M26 64 L108 60 L104 116 L30 118 Z" className="fill-highlight" />
      <g {...line}>
        <path d="M18 58 L102 54 L98 108 L24 110 Z" />
        <path d="M12 40 L108 36 L106 58 L14 60 Z" />
        <path d="M58 38 L60 109" />
        <path d="M58 38 C40 16 24 30 40 38 C46 41 53 40 58 38 C67 14 94 22 78 36 C72 40 64 40 58 38" />
      </g>
    </svg>
  );
}

/** Seasonal: the Christmas theme draws a tree, every other theme a potted plant in the same spot. */
export function TreeDoodle({ className = "", ...props }: Doodle) {
  return (
    <>
      <ChristmasTree className={`${className} hidden christmas:inline`} {...props} />
      <PlantDoodle className={`${className} christmas:hidden`} {...props} />
    </>
  );
}

function PlantDoodle(props: Doodle) {
  return (
    <svg viewBox="0 0 100 124" aria-hidden {...props}>
      <path d="M36 88 L76 88 L71 120 L41 120 Z" className="fill-orange" />
      <g {...line}>
        <path d="M27 84 L73 84" />
        <path d="M30 84 L35 116 L65 116 L70 84" />
        <path d="M50 84 C50 70 50 56 50 38" />
        <path d="M50 68 C38 68 26 60 22 46 C36 44 48 52 50 68Z" />
        <path d="M50 56 C62 56 74 48 78 34 C64 32 52 40 50 56Z" />
        <path d="M50 38 C44 30 44 20 50 12 C56 20 56 30 50 38Z" />
        <path d="M30 50 C37 54 43 59 48 65" />
        <path d="M70 38 C63 42 57 47 52 53" />
      </g>
    </svg>
  );
}

function ChristmasTree(props: Doodle) {
  return (
    <svg viewBox="0 0 100 124" aria-hidden {...props}>
      <path
        d="M57 22 L30 62 L44 60 L22 96 L92 94 L70 60 L84 62 Z"
        className="fill-orange"
      />
      <g {...line}>
        <path d="M50 20 L22 58 L36 56 L14 90 L86 88 L64 56 L78 58 Z" />
        <path d="M44 90 L44 110 L56 110 L56 89" />
        <path d="M50 4 C51 10 53 12 59 13 C53 14 51 16 50 22 C49 16 47 14 41 13 C47 12 49 10 50 4Z" />
      </g>
      <circle cx="38" cy="74" r="3" fill="currentColor" />
      <circle cx="60" cy="68" r="3" fill="currentColor" />
      <circle cx="54" cy="80" r="3" fill="currentColor" />
    </svg>
  );
}

export function Sparkle(props: Doodle) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path
        {...line}
        strokeWidth={2}
        d="M12 2 C13 9 15 11 22 12 C15 13 13 15 12 22 C11 15 9 13 2 12 C9 11 11 9 12 2Z"
      />
    </svg>
  );
}

/** Hand-drawn underline; stretches to its parent's width. */
export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 12"
      preserveAspectRatio="none"
      aria-hidden
      className={`rough pointer-events-none absolute inset-x-0 -bottom-2 h-2 w-full text-gold/45 ${className}`}
    >
      <path
        {...line}
        strokeWidth={2.2}
        d="M3 8 C20 2 32 11 52 6 S82 2 102 7 S140 11 160 5 S188 4 197 7"
      />
    </svg>
  );
}

/** Hair (and one hat), picked per person; the beanie is the one coloured piece. */
const HAIR: { lines: string[]; hat?: boolean; pet?: "staffie" | "mutt" | "ginger" | "tabby" }[] = [
  { lines: ["M24 46 C21 31 30 22 40 25 C42 16 54 14 58 23 C66 18 79 27 77 42"] },
  { lines: ["M21 60 C14 31 34 17 50 18 C68 17 88 31 79 60 C76 47 72 39 66 35 C56 41 41 41 31 35 C27 41 23 49 21 60Z"] },
  { lines: ["M42 13 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0", "M27 35 C34 23 66 23 73 35"] },
  { lines: ["M29 31 L33 18 L41 28 L46 12 L54 26 L62 14 L66 28 L74 21 L72 34"] },
  { lines: ["M22 41 C24 20 76 20 78 41", "M19 41 C40 38 60 38 81 41 L81 49 C60 46 40 46 19 49 Z"], hat: true },
  // long curls: a big scalloped mass over the top and down past the shoulders, a curly fringe, a few loose curls in it
  {
    lines: [
      "M16 46 A8 8 0 0 1 18 32 A8 8 0 0 1 26 21 A8 8 0 0 1 37 13 A8 8 0 0 1 50 10 A8 8 0 0 1 63 13 A8 8 0 0 1 74 21 A8 8 0 0 1 82 32 A8 8 0 0 1 84 46",
      "M16 46 A7.5 7.5 0 0 0 9 57 A7.5 7.5 0 0 0 7 70 A7.5 7.5 0 0 0 9 83 A7.5 7.5 0 0 0 15 95",
      "M84 46 A7.5 7.5 0 0 1 91 57 A7.5 7.5 0 0 1 93 70 A7.5 7.5 0 0 1 91 83 A7.5 7.5 0 0 1 85 95",
      "M22 40 A4.2 4.2 0 0 0 30 40 A4.2 4.2 0 0 0 38 39 A4.2 4.2 0 0 0 46 40 A4.2 4.2 0 0 0 54 40 A4.2 4.2 0 0 0 62 39 A4.2 4.2 0 0 0 70 40 A4.2 4.2 0 0 0 78 40",
      "M11 61 a3.5 3.5 0 1 0 4 4",
      "M12 78 a3.5 3.5 0 1 0 4 4",
      "M89 61 a3.5 3.5 0 1 1 -4 4",
      "M88 78 a3.5 3.5 0 1 1 -4 4",
      "M30 24 a3.5 3.5 0 1 0 5 -2",
      "M70 24 a3.5 3.5 0 1 1 -5 -2",
    ],
  },
  // not a person at all: the family Staffie
  { lines: [], pet: "staffie" },
  // and the black mutt with the half-folded ears and the grey muzzle
  { lines: [], pet: "mutt" },
  // and the two cats: the ginger one in its cone, and the tabby
  { lines: [], pet: "ginger" },
  { lines: [], pet: "tabby" },
  // grandpa: bald with side tufts, round glasses, a moustache
  {
    lines: [
      "M21 47 C20 39 24 34 29 31",
      "M79 47 C80 39 76 34 71 31",
      "M33 51 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0",
      "M53 51 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0",
      "M47 50 C49 48.5 51 48.5 53 50",
      "M33 50 L21 48",
      "M67 50 L79 48",
      "M39 67 C43 62.5 48 63 50 65.5 C52 63 57 62.5 61 67",
    ],
  },
];

/** The face a seed picks on its own, before anyone shuffles it. */
// the automatic pick stays on the first faces, so people saved before a face was added keep the one they had
const SEEDED_FACES = 5;
export const faceOf = (seed: string) => [...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % SEEDED_FACES;
/** The picker's order: people first, then the animals (new faces are appended to HAIR so saved picks never shift). */
export const FACE_ORDER = HAIR.map((h, i) => ({ i, pet: !!h.pet }))
  .sort((a, b) => Number(a.pet) - Number(b.pet))
  .map((f) => f.i);

/** A naive face for people without a photo; the hair (or a beanie) picks itself from the id unless a face was chosen. */
export function FaceDoodle({ seed, face, ...props }: Doodle & { seed: string; face?: number }) {
  const hair = HAIR[(face ?? faceOf(seed)) % HAIR.length];
  if (hair.pet === "staffie") return <DogFace {...props} />;
  if (hair.pet === "mutt") return <MuttFace {...props} />;
  if (hair.pet) return <CatFace tabby={hair.pet === "tabby"} {...props} />;
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <circle cx="33" cy="65" r="5.5" className="fill-highlight/60" />
      <circle cx="67" cy="65" r="5.5" className="fill-highlight/60" />
      {hair.hat && (
        <>
          <path d="M25 43 C28 26 72 26 75 43 Z" className="fill-highlight" />
          <circle cx="50" cy="16" r="6" className="fill-highlight" />
        </>
      )}
      <g {...line}>
        <path d="M50 23 C70 22 81 37 80 55 C79 75 66 86 50 86 C33 86 20 75 20 55 C20 37 31 24 50 23Z" />
        <path d="M20.5 51 C14 49 13.5 61 20.5 62" />
        <path d="M79.5 51 C86 49 86.5 61 79.5 62" />
        <path d="M50 56 C47.5 61 49.5 63.5 53 62.5" />
        <path d="M40 70 C45 76 56 76 61 69" />
        {hair.lines.map((d) => (
          <path key={d} d={d} />
        ))}
        {hair.hat && <path d="M44 16 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" />}
      </g>
      <circle cx="40" cy="51" r="3.4" fill="currentColor" />
      <circle cx="60" cy="51" r="3.4" fill="currentColor" />
    </svg>
  );
}

/** A Staffie, just the head and kept sweet: folded rose ears, a broad muzzle with whisker dots, shiny eyes, blushing cheeks and a small happy mouth. */
function DogFace(props: Doodle) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <circle cx="26" cy="48" r="5" className="fill-highlight/60" />
      <circle cx="74" cy="48" r="5" className="fill-highlight/60" />
      <path d="M44 66 C44 74 56 74 56 66 C54 67.5 46 67.5 44 66Z" className="fill-highlight/60" />
      <g {...line}>
        <path d="M50 30 C67 29 79 35 82 47 C86 56 86 64 80 72 C72 81 60 84 50 84 C40 84 28 81 20 72 C14 64 14 56 18 47 C21 35 33 29 50 30Z" />
        {/* rose ears: a flap that folds back on itself, with the crease drawn in */}
        <path d="M28 36 C23 27 13 26 10 34 C13 38 18 42 21 46" />
        <path d="M14 33 C18 34 21 36 23 40" />
        <path d="M72 36 C77 27 87 26 90 34 C87 38 82 42 79 46" />
        <path d="M86 33 C82 34 79 36 77 40" />
        {/* the muzzle: rises from the mouth corners over the bridge of the nose, so the snout reads apart from the face */}
        <path d="M26 60 C23 51 31 46 41 47 C45 47.5 55 47.5 59 47 C69 46 77 51 74 60" />
        <path d="M50 59 L50 63" />
        <path d="M26 60 C36 65 44 65 50 63 C56 65 64 65 74 60" />
        <path d="M44 66 C44 74 56 74 56 66" />
      </g>
      <path d="M43 52 C43 48 57 48 57 52 C57 57 52 59 50 59 C48 59 43 57 43 52Z" fill="currentColor" />
      {[[33, 55], [37.5, 53], [36, 57.5], [67, 55], [62.5, 53], [64, 57.5]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.3} fill="currentColor" />
      ))}
      <circle cx="38" cy="41" r="4.2" fill="currentColor" />
      <circle cx="62" cy="41" r="4.2" fill="currentColor" />
      <circle cx="39.5" cy="39.5" r="1.3" className="fill-paper" />
      <circle cx="63.5" cy="39.5" r="1.3" className="fill-paper" />
    </svg>
  );
}

/** A black mutt, just the head: broad ears set high that fold over at the tips, a rounded skull narrowing into a long snout, an open smile. */
function MuttFace(props: Doodle) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <path d="M44 82 C44 90 56 90 56 82 C53 83.5 47 83.5 44 82Z" className="fill-highlight/60" />
      <g {...line}>
        <path d="M50 24 C64 24 75 32 75 44 C75 52 71 56 68 60 C66 65 66 71 65 77 C63 84 57 88 50 88 C43 88 37 84 35 77 C34 71 34 65 32 60 C29 56 25 52 25 44 C25 32 36 24 50 24Z" />
        {/* the ears stand up and out, then the tips fold over */}
        <path d="M37 26 C33 18 26 11 18 9 C14 12 13 17 15 21 C18 24 22 26 24 30 C25 34 27 38 28 41" />
        <path d="M15 21 C19 19 23 19 27 20" />
        <path d="M63 26 C67 18 74 11 82 9 C86 12 87 17 85 21 C82 24 78 26 76 30 C75 34 73 38 72 41" />
        <path d="M85 21 C81 19 77 19 73 20" />
        <path d="M36 39 C38 37.5 41 37.5 43 39" />
        <path d="M57 39 C59 37.5 62 37.5 64 39" />
        {/* the bridge of the long snout runs from between the eyes down to the nose */}
        <path d="M43 50 C44 58 43 64 41 70" />
        <path d="M57 50 C56 58 57 64 59 70" />
        <path d="M38 79 C42 89 58 89 62 79" />
        <path d="M38 79 C44 81.5 47 81.5 50 79.5 C53 81.5 56 81.5 62 79" />
        <path d="M44 82 C44 90 56 90 56 82" />
      </g>
      <path d="M41 73 C41 68.5 59 68.5 59 73 C59 77.5 54 79.5 50 79.5 C46 79.5 41 77.5 41 73Z" fill="currentColor" />
      <circle cx="40" cy="45" r="3.4" fill="currentColor" />
      <circle cx="60" cy="45" r="3.4" fill="currentColor" />
    </svg>
  );
}

/** A cat: pointed ears, pink nose, whiskers. The ginger one is chubby, with the white blaze and big round eyes; the tabby the forehead M and sleepy eyes. */
function CatFace({ tabby, ...props }: Doodle & { tabby: boolean }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      {!tabby && (
        <>
          {/* ginger patches either side of the white blaze */}
          <path d="M16 52 C16 40 28 32 45 32 C43 38 41 44 39 49 C30 49 22 50 16 52Z" className="fill-highlight/35" />
          <path d="M84 52 C84 40 72 32 55 32 C57 38 59 44 61 49 C70 49 78 50 84 52Z" className="fill-highlight/35" />
        </>
      )}
      <path d="M46 62 L54 62 L50 66.5Z" className="fill-highlight/60" />
      <g {...line}>
        {/* the ginger one is the chubby one: fuller cheeks */}
        <path d={tabby ? "M50 30 C68 30 82 40 82 56 C82 72 68 82 50 82 C32 82 18 72 18 56 C18 40 32 30 50 30Z" : "M50 32 C70 32 86 42 88 58 C89 74 71 85 50 85 C29 85 11 74 12 58 C14 42 30 32 50 32Z"} />
        <path d="M24 42 L22 15 L42 31" />
        <path d="M76 42 L78 15 L58 31" />
        <path d="M46 62 L54 62 L50 66.5Z" />
        <path d="M50 66.5 L50 69 C48 72 44 72 42 70" />
        <path d="M50 69 C52 72 56 72 58 70" />
        <g strokeWidth={1.75}>
          <path d="M28 25 L27 33" />
          <path d="M72 25 L73 33" />
          <path d="M31 64 L10 61" />
          <path d="M31 67 L10 69" />
          <path d="M32 70 L14 76" />
          <path d="M69 64 L90 61" />
          <path d="M69 67 L90 69" />
          <path d="M68 70 L86 76" />
        </g>
        {tabby ? (
          <>
            <path d="M41 36 L43 44" />
            <path d="M50 33 L50 43" />
            <path d="M59 36 L57 44" />
            <path d="M19 55 L27 56.5" />
            <path d="M20 60.5 L27 60.5" />
            <path d="M81 55 L73 56.5" />
            <path d="M80 60.5 L73 60.5" />
            <path d="M31 54 C34 50 40 50 43 53.5 C40 56.5 34 56.5 31 54Z" />
            <path d="M69 54 C66 50 60 50 57 53.5 C60 56.5 66 56.5 69 54Z" />
          </>
        ) : (
          <>
            <circle cx="38" cy="52" r="6.5" />
            <circle cx="62" cy="52" r="6.5" />
          </>
        )}
      </g>
      {tabby ? (
        <>
          <ellipse cx="37" cy="53.5" rx="1.4" ry="2.6" fill="currentColor" />
          <ellipse cx="63" cy="53.5" rx="1.4" ry="2.6" fill="currentColor" />
        </>
      ) : (
        <>
          <circle cx="38" cy="52.5" r="3.6" fill="currentColor" />
          <circle cx="62" cy="52.5" r="3.6" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

/* Doodle icons: 24px grid, one color (currentColor), wobbly line only. Colour fills stay with the larger illustrations. */

function icon(lines: string[], dots: [number, number][] = [], r = 1.1) {
  return function DoodleIcon({ strokeWidth: _, className = "", ...props }: Doodle) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={`rough-sm ${className}`} {...props}>
        <g {...line} strokeWidth={1.75}>
          {lines.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {dots.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="currentColor" />
        ))}
      </svg>
    );
  };
}

export const BulbDoodle = icon([
  "M9 16.5 C9 13.5 6 12.5 6 8.8 C6 5.4 8.8 3 12 3 C15.4 3 18 5.4 18 8.8 C18 12.5 15 13.5 15 16.5 Z",
  "M9.6 19.6 L14.6 19.4",
  "M10.6 22 L13.4 22",
  "M11 13 C10.5 10.5 13.5 10.5 13 13",
]);

export const GiftIconDoodle = icon([
  "M4.6 11.4 C9.4 11.2 14.6 11.2 19.4 11.3 C19.5 14.2 19.4 17.2 19.5 20.1 C19.5 20.6 19.2 21 18.6 21 C14.2 21.1 9.8 21.1 5.4 21.1 C4.9 21.1 4.5 20.7 4.5 20.2 C4.6 17.2 4.5 14.3 4.6 11.4 Z",
  "M3.4 7.6 C9.1 7.4 14.9 7.4 20.6 7.5 C20.8 8.8 20.7 10.1 20.6 11.4 C14.9 11.5 9.1 11.5 3.4 11.4 C3.3 10.1 3.2 8.8 3.4 7.6 Z",
  "M12 7.5 C12.1 12 11.9 16.6 12 21",
  "M12 7.4 C10.6 4.6 6.8 3.6 7 5.8 C7.2 7.4 10 7.5 12 7.4 C14 7.5 16.8 7.4 17 5.8 C17.2 3.6 13.4 4.6 12 7.4",
]);

export const BagDoodle = icon(
  [
    "M5.6 7.6 C9.6 7.4 14.4 7.4 18.4 7.3 C19 7.3 19.4 7.7 19.5 8.3 C19.8 12 20 15.6 20.3 19.6 C20.4 20.6 19.8 21.2 18.8 21.2 C14.2 21.3 9.8 21.4 5.2 21.4 C4.2 21.4 3.6 20.7 3.7 19.8 C4 15.8 4.3 12 4.6 8.4 C4.7 7.9 5.1 7.6 5.6 7.6 Z",
    "M8.8 7.4 C8.4 2.4 15.6 2.4 15.2 7.4",
    "M7.2 11.2 C7.2 12.4 7.3 13.6 7.4 14.6",
  ],
  [[9, 10.2], [15, 10]],
  0.9,
);

export const TruckDoodle = icon([
  "M5.8 6.2 C8.6 6.1 11.4 6 14.2 6 C14.8 6 15.2 6.4 15.2 7 C15.3 10.2 15.3 13.4 15.4 16.6 C12.2 16.7 9 16.7 5.8 16.8 C5.2 16.8 4.8 16.4 4.8 15.8 C4.8 12.8 4.9 10 4.8 7.1 C4.8 6.6 5.2 6.2 5.8 6.2 Z",
  "M15.2 9.4 C16.5 9.4 17.8 9.4 19 9.4 C19.5 9.4 19.8 9.6 20 10 C20.7 11.1 21.3 12.2 22 13.4 C22 14.4 22 15.4 22 16.4 C19.8 16.5 17.6 16.5 15.4 16.6",
  "M1.6 9.2 L3 9.2",
  "M1.2 12.2 L3 12.2",
  "M7.2 18.4 a1.9 1.9 0 1 0 3.8 0 a1.9 1.9 0 1 0 -3.8 0",
  "M16 18.4 a1.9 1.9 0 1 0 3.8 0 a1.9 1.9 0 1 0 -3.8 0",
]);

export const BoxDoodle = icon([
  "M3.8 8 C6.5 6.6 9.3 5.3 12 4 C14.7 5.3 17.5 6.6 20.2 8 C20.3 11 20.1 13.9 20.2 16.8 C17.5 18.2 14.7 19.5 12 20.8 C9.3 19.5 6.5 18.2 3.8 16.8 C3.9 13.9 3.7 11 3.8 8 Z",
  "M3.8 8 C6.5 9.4 9.3 10.6 12 12 C14.7 10.6 17.5 9.4 20.2 8",
  "M12 12 C12.1 15 11.9 17.9 12 20.8",
  "M7.8 6 C10.5 7.3 13.3 8.7 16 10",
]);

export const PiggyDoodle = icon(
  [
    "M3.5 12 C3.5 7.5 8 5.5 12.5 5.5 C17.5 5.5 20.5 8.5 20.5 12 C20.5 15 18.5 17 16.5 17.8 L16.5 21 L13.8 21 L13.8 19 L10 19 L10 21 L7.2 21 L7.2 17.8 C5 16.8 3.5 14.8 3.5 12Z",
    "M7.5 6.6 L6.8 3.2 L10 5.6",
    "M10.8 8.4 L14 8.2",
    "M20.5 10.6 L22.6 10.4 L22.8 13.4 L20.6 13.6",
  ],
  [[7.4, 10.8]],
);

const Snowflake = icon(
  [
    "M12 2.5 C12.2 9 11.8 15 12 21.5",
    "M3.8 7.2 C9.2 10.4 14.8 13.6 20.2 16.8",
    "M3.8 16.8 C9.2 13.6 14.8 10.4 20.2 7.2",
    "M9.6 3.8 L12 6.2 L14.4 3.8",
    "M9.6 20.2 L12 17.8 L14.4 20.2",
  ],
  [[12, 12]],
  1.6,
);
const HeartDoodle = icon([
  "M12 19.8 C6.2 15.6 3.6 12.6 3.6 9.1 C3.6 6.6 5.6 4.6 8 4.6 C9.8 4.6 11.2 5.7 12 7.2 C12.8 5.7 14.2 4.6 16 4.6 C18.4 4.6 20.4 6.6 20.4 9.1 C20.4 12.6 17.8 15.6 12 19.8Z",
]);
/** Seasonal: a snowflake in the Christmas theme, a heart in the others. */
export function SnowDoodle({ className = "", ...props }: Doodle) {
  return (
    <>
      <Snowflake className={`${className} hidden christmas:inline`} {...props} />
      <HeartDoodle className={`${className} christmas:hidden`} {...props} />
    </>
  );
}

/** Christmas only: a light snowfall behind everything, in a pale icy blue-gray (white would vanish on the white canvas). Placed once per app; reduced motion turns it off. */
// quiet on purpose: a few small, half-faded flakes, so the snow sits behind the content
const FLAKES = Array.from({ length: 20 }, () => ({
  left: Math.random() * 100,
  size: 2.5 + Math.random() * 3.5,
  duration: 10 + Math.random() * 12,
  delay: -Math.random() * 22,
  drift: (Math.random() * 2 - 1) * 40,
}));
export function Snowfall() {
  return (
    <div aria-hidden className="snowfall pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-50">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="absolute -top-3 rounded-full bg-[#c7d5e2]"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animation: `snowfall ${f.duration}s linear ${f.delay}s infinite`,
            ["--drift" as string]: `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

export const ChartDoodle = icon([
  "M3.8 20.2 C9 19.9 15 20.3 20.4 20",
  "M6.6 17 C6.5 15 6.7 13 6.6 11.4",
  "M12 17 C11.9 13 12.1 9 12 5.2",
  "M17.4 17 C17.3 15.4 17.5 13.8 17.4 8.6",
]);
export const PhoneDoodle = icon(
  [
    "M7.2 3.6 C10.4 3.4 13.6 3.6 16.8 3.5 C17.2 9 16.9 15 17 20.4 C13.6 20.6 10.4 20.4 7 20.5 C6.9 15 7.2 9 7.2 3.6",
    "M10.6 6.2 L13.4 6.1",
  ],
  [[12, 17.6]],
);
export const HomeDoodle = icon([
  "M3.5 11.2 L12 4 L20.6 11.4",
  "M5.8 9.6 C5.6 13 5.9 16.6 5.8 20 C10 20.2 14 19.8 18.3 20 C18.1 16.6 18.4 13 18.2 9.4",
  "M10 20 C10 18 9.9 16 10.1 14.6 C11.4 14.4 12.6 14.5 13.9 14.6 C14 16.4 13.9 18.2 14 20",
]);
export const PersonPlusDoodle = icon([
  "M6.5 7.5 a3.6 3.6 0 1 0 7.2 0 a3.6 3.6 0 1 0 -7.2 0",
  "M3 21 C3 16 6 13.5 10 13.5 C14 13.5 17 16 17 21",
  "M19.5 5 L19.5 11 M16.5 8 L22.5 8",
]);

export const ScissorsDoodle = icon(
  [
    "M3.5 6.5 a2.8 2.8 0 1 0 5.6 0 a2.8 2.8 0 1 0 -5.6 0",
    "M3.5 17.5 a2.8 2.8 0 1 0 5.6 0 a2.8 2.8 0 1 0 -5.6 0",
    "M8.6 8.2 C12.8 11.6 16.8 15 21 18.6",
    "M8.6 15.8 C12.8 12.4 16.8 9 21 5.4",
  ],
  [[13.2, 12]],
  0.9,
);

/* Everyday UI icons, drawn by hand to match */
export const PlusDoodle = icon(["M12 4.5 C12.2 9 11.8 15 12 19.5", "M4.5 12 C9 11.8 15 12.2 19.5 12"]);
export const XDoodle = icon(["M5.5 5.8 C10 10 14 14 18.5 18.2", "M18.4 5.6 C14 10 10 14 5.6 18.4"]);
export const CheckDoodle = icon(["M4.5 12.8 L9.4 17.6 C12.6 13.4 15.8 9.6 19.6 6.2"]);
export const ArrowRightDoodle = icon(["M4 12.2 C9 11.8 14.5 12.2 19.5 12", "M13.6 6.2 L19.5 12 L13.4 17.8"]);
export const ArrowLeftDoodle = icon(["M20 12.2 C15 11.8 9.5 12.2 4.5 12", "M10.4 6.2 L4.5 12 L10.6 17.8"]);
export const ArrowUpRightDoodle = icon(["M6.4 17.6 C10 14 14 10 17.5 6.5", "M8.2 6.4 L17.5 6.5 L17.6 15.8"]);
export const ChevronRightDoodle = icon(["M9 5.5 L15.4 12 L9.2 18.5"]);
export const EllipsisDoodle = icon([], [[5, 12.2], [12, 11.8], [19, 12.1]], 1.7);
export const PencilDoodle = icon([
  "M15.4 4.2 C16 3.6 16.8 3.6 17.4 4.2 L19.8 6.6 C20.4 7.2 20.4 8 19.8 8.6 C16.1 12.3 12.3 16 8.6 19.6 C7 19.8 5.4 20 3.8 20.2 C4 18.6 4.2 17 4.4 15.4 C8 11.6 11.7 7.9 15.4 4.2 Z",
  "M13.2 6.4 C14.7 7.9 16.1 9.3 17.6 10.8",
  "M4.4 15.4 C5.8 16.8 7.2 18.2 8.6 19.6",
]);
export const TrashDoodle = icon([
  "M4 6.6 C9 6.2 15 6.4 20 6.2",
  "M9 6.3 L9.4 3.8 L14.6 3.7 L15 6.2",
  "M6 6.6 L7 20 L17 20.2 L18.1 6.4",
  "M10 10.2 L10.3 16.6",
  "M14.1 10 L13.8 16.6",
]);
export const CameraDoodle = icon(
  [
    "M4.4 8 L7.6 7.8 C8.1 6.9 8.7 5.9 9.2 5 C11.1 5 12.9 5 14.8 5 C15.3 5.9 15.9 6.9 16.4 7.8 L19.6 7.8 C20.4 7.8 21 8.4 21 9.2 C21 12.1 20.9 15.1 21 18 C21 18.8 20.4 19.4 19.6 19.4 C14.5 19.4 9.5 19.5 4.4 19.4 C3.6 19.4 3 18.8 3 18 C3.1 15.1 3 12.3 3 9.4 C3 8.6 3.6 8 4.4 8 Z",
    "M8.6 13.4 a3.4 3.4 0 1 0 6.8 0 a3.4 3.4 0 1 0 -6.8 0",
  ],
  [[18.2, 10.4]],
  0.9,
);
export const CalendarDoodle = icon(
  [
    "M5 6 C9.7 5.9 14.3 5.9 19 5.8 C19.8 5.8 20.4 6.4 20.4 7.2 C20.3 11 20.5 15 20.4 18.8 C20.4 19.6 19.8 20.2 19 20.2 C14.3 20.3 9.7 20.3 5 20.4 C4.2 20.4 3.6 19.8 3.6 19 C3.7 15.1 3.5 11.3 3.6 7.4 C3.6 6.6 4.2 6 5 6 Z",
    "M3.6 10.2 C9.2 9.9 14.8 10.2 20.4 10",
    "M8 3.4 L8.1 7.6",
    "M16 3.3 L15.9 7.4",
  ],
  [[8, 14], [12, 14], [16, 13.9], [8, 17.2], [12, 17.1]],
  1,
);
export const GlobeDoodle = icon([
  "M3.5 12 a8.5 8.5 0 1 0 17 0 a8.5 8.5 0 1 0 -17 0",
  "M3.9 12.2 C9 11.8 15 12.2 20.1 11.9",
  "M12 3.5 C7.8 8 7.9 16 12.1 20.5",
  "M12 3.5 C16.2 8 16.1 16 11.9 20.5",
]);
export const PinDoodle = icon([
  "M12 21 C7 15.5 5 12.5 5 9.5 C5 5.5 8.2 3 12 3 C15.8 3 19 5.5 19 9.5 C19 12.5 17 15.5 12 21Z",
  "M9.6 9.5 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0",
]);
export const SlidersDoodle = icon([
  "M4 7.2 C8 6.8 14 7.2 20 6.9",
  "M4 17.1 C9 16.8 15 17.2 20 16.9",
  "M12.6 7 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0",
  "M6.2 17 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0",
]);

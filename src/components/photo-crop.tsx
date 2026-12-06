import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useT } from "@/lib/i18n";
import type { Crop } from "@/lib/gifts";

const MAX_ZOOM = 4;

/**
 * Pick the square of a photo to keep: drag to move, pinch or the slider to zoom.
 * State is the crop itself in source pixels (centre + zoom), so the view and the result can't drift apart.
 */
export function PhotoCrop({
  file,
  onDone,
  onCancel,
  onError,
}: {
  file: File;
  onDone: (crop: Crop) => void;
  onCancel: () => void;
  onError: () => void;
}) {
  const t = useT();
  const frame = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string>();
  const [size, setSize] = useState<{ w: number; h: number }>();
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: 0, y: 0 });
  const [view, setView] = useState(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setView(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [size]); // the frame is a new element once the photo has loaded

  // iOS Safari zooms the whole page on a pinch despite touch-action: none; cancelling its gesture and two-finger touch events keeps the pinch ours
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const stop = (e: Event) => e.preventDefault();
    const stopPinch = (e: TouchEvent) => e.touches.length > 1 && e.preventDefault();
    el.addEventListener("gesturestart", stop);
    el.addEventListener("gesturechange", stop);
    el.addEventListener("touchmove", stopPinch, { passive: false });
    return () => {
      el.removeEventListener("gesturestart", stop);
      el.removeEventListener("gesturechange", stop);
      el.removeEventListener("touchmove", stopPinch);
    };
  }, [size]);

  if (!size) {
    return (
      <div ref={frame} className="mx-auto aspect-square w-full max-w-72 rounded-[36px] bg-canvas">
        {src && (
          <img
            src={src}
            alt=""
            className="hidden"
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
              setSize({ w, h });
              setCenter({ x: w / 2, y: h / 2 });
            }}
            onError={onError}
          />
        )}
      </div>
    );
  }

  const side = Math.min(size.w, size.h) / zoom;
  const clamp = (c: { x: number; y: number }, s = side) => ({
    x: Math.min(Math.max(c.x, s / 2), size.w - s / 2),
    y: Math.min(Math.max(c.y, s / 2), size.h - s / 2),
  });
  const shown = clamp(center);
  const scale = view / side;

  const zoomTo = (z: number) => {
    const next = Math.min(Math.max(z, 1), MAX_ZOOM);
    setZoom(next);
    setCenter((c) => clamp(c, Math.min(size.w, size.h) / next));
  };

  const onMove = (e: PointerEvent) => {
    const before = pointers.current.get(e.pointerId);
    if (!before) return;
    const points = [...pointers.current.values()];
    const now = { x: e.clientX, y: e.clientY };
    if (points.length === 2) {
      // pinch: the change in distance between both fingers zooms
      const other = points.find((p) => p !== before)!;
      const was = Math.hypot(before.x - other.x, before.y - other.y);
      const is = Math.hypot(now.x - other.x, now.y - other.y);
      if (was > 0) zoomTo(zoom * (is / was));
    } else {
      setCenter((c) => clamp({ x: c.x - (now.x - before.x) / scale, y: c.y - (now.y - before.y) / scale }));
    }
    pointers.current.set(e.pointerId, now);
  };
  const onUp = (e: PointerEvent) => pointers.current.delete(e.pointerId);

  return (
    // data-vaul-no-drag: dragging the photo (or the slider) must not drag the drawer down
    <div data-vaul-no-drag className="flex flex-col gap-4">
      <div
        ref={frame}
        className="relative mx-auto aspect-square w-full max-w-72 touch-none overflow-hidden rounded-[36px] bg-canvas select-none"
        onPointerDown={(e) => {
          // a first finger starts afresh: a lift we never heard (iOS can drop one after a pinch) would leave a ghost
          // pointer behind, and every later one-finger drag would read as a pinch and zoom instead of moving
          if (e.isPrimary) pointers.current.clear();
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // the pointer is already gone; the move handlers still see it while it is over the frame
          }
        }}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onLostPointerCapture={onUp}
        onWheel={(e) => zoomTo(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          className="pointer-events-none absolute max-w-none origin-top-left"
          style={{
            width: size.w,
            height: size.h,
            transform: `translate(${view / 2 - shown.x * scale}px, ${view / 2 - shown.y * scale}px) scale(${scale})`,
          }}
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[36px] ring-1 ring-ink/10 ring-inset" />
      </div>
      <p className="text-sm text-muted-foreground">{t.cropHint}</p>
      <input
        type="range"
        min={1}
        max={MAX_ZOOM}
        step={0.01}
        value={zoom}
        aria-label={t.zoom}
        onChange={(e) => zoomTo(Number(e.target.value))}
        className="w-full accent-orange"
      />
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onCancel} className="capsule dotted h-14 px-6">
          {t.cancel}
        </button>
        <button
          type="button"
          onClick={() => onDone({ x: shown.x - side / 2, y: shown.y - side / 2, side })}
          className="capsule pop h-14 bg-orange px-6 text-paper"
        >
          {t.usePhoto}
        </button>
      </div>
    </div>
  );
}

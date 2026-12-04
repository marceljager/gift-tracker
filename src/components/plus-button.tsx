import type { ComponentProps } from "react";
import { PlusDoodle } from "@/components/naive";

/** The raspberry + used across the app, with the same hover as every coloured action (see `pop` in index.css). */
export function PlusButton({
  className = "",
  iconClassName = "size-6",
  ...props
}: ComponentProps<"button"> & { iconClassName?: string }) {
  return (
    <button
      type="button"
      className={`pop grid place-items-center bg-orange text-paper ${className}`}
      {...props}
    >
      <PlusDoodle className={iconClassName} />
    </button>
  );
}

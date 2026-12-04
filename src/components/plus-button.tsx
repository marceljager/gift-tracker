import {
  Button,
  type ButtonProps,
} from "@animate-ui/react/primitives/buttons/button";
import { PlusDoodle } from "@/components/naive";

/**
 * The orange + used across the app: Animate UI's springy grow and squish, an orange glow,
 * and the plus turning a quarter with a little overshoot. Stays orange on hover.
 */
export function PlusButton({
  className = "",
  iconClassName = "size-6",
  ...props
}: ButtonProps & { className?: string; iconClassName?: string }) {
  return (
    <Button
      type="button"
      hoverScale={1.08}
      tapScale={0.9}
      className={`group/plus grid place-items-center bg-orange text-paper transition-shadow duration-200 hover:shadow-[0_8px_20px_-6px_var(--orange)] ${className}`}
      {...props}
    >
      <PlusDoodle
        className={`transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/plus:rotate-90 motion-reduce:transition-none ${iconClassName}`}
      />
    </Button>
  );
}

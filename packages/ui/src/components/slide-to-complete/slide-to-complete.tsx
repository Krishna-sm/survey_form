import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { cn } from "../../utils/cn";
import { Icon } from "../icon/icon";
import { Typography } from "../typography/typography";

export interface SlideToCompleteProps {
  label?: string;
  completedLabel?: string;
  onComplete: () => void;
  disabled?: boolean;
  className?: string;
}

const THUMB_SIZE = 44;
const TRACK_PADDING = 4;
const COMPLETE_THRESHOLD = 0.78;

/** Material 3 Indigo slide-to-complete action bar for dismissing alarm popups. */
export function SlideToComplete({
  label = "Complete",
  completedLabel = "Completed",
  onComplete,
  disabled = false,
  className,
}: SlideToCompleteProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  const progressRef = useRef(0);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const maxTravelRef = useRef(1);

  const finishSlide = () => {
    setCompleted(true);
    draggingRef.current = false;
    progressRef.current = 1;
    setProgress(1);
    setDragging(false);
    onComplete();
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || completed || !trackRef.current) return;
    const width = trackRef.current.clientWidth;
    maxTravelRef.current = Math.max(1, width - THUMB_SIZE - TRACK_PADDING * 2);
    startXRef.current =
      event.clientX - progressRef.current * maxTravelRef.current;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    draggingRef.current = true;
    setDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current || completed) return;
    const delta = event.clientX - startXRef.current;
    const next = Math.min(1, Math.max(0, delta / maxTravelRef.current));
    progressRef.current = next;
    setProgress(next);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current || completed) return;
    draggingRef.current = false;
    if (progressRef.current >= COMPLETE_THRESHOLD) {
      finishSlide();
      return;
    }
    setDragging(false);
    progressRef.current = 0;
    setProgress(0);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || completed) return;
    if (
      event.key === "Enter" ||
      event.key === " " ||
      event.key === "ArrowRight"
    ) {
      event.preventDefault();
      finishSlide();
    }
  };

  const maxTravel = trackRef.current
    ? Math.max(0, trackRef.current.clientWidth - THUMB_SIZE - TRACK_PADDING * 2)
    : 0;
  const thumbOffset = progress * maxTravel;

  return (
    <div
      ref={trackRef}
      data-completed={completed ? "true" : undefined}
      className={cn(
        "relative flex h-[52px] w-full items-center overflow-hidden rounded-full border border-outline-variant bg-surface-container p-1 select-none",
        disabled && "pointer-events-none opacity-40",
        className,
      )}
    >
      {/* Animated Indigo fill trail */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 rounded-full bg-primary-container",
          !dragging && "transition-all duration-200 ease-emphasized",
        )}
        style={{ width: `${Math.max(16, progress * 100)}%` }}
      />

      {/* Centered prompt text */}
      <div className="pointer-events-none relative z-10 flex w-full items-center justify-center">
        <Typography
          as="span"
          variant="label-lg"
          tone={completed ? "primary" : "default"}
          className="tracking-wide transition-opacity duration-150"
        >
          {completed ? completedLabel : label}
        </Typography>
      </div>

      {/* Draggable / keyboard-activatable >>> handle */}
      <button
        type="button"
        aria-label={label}
        disabled={disabled || completed}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        style={{ transform: `translateX(${thumbOffset}px)` }}
        className={cn(
          "absolute left-1 z-20 flex size-11 touch-none cursor-grab items-center justify-center rounded-full bg-primary text-on-primary shadow-level-1",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          "active:cursor-grabbing",
          !dragging && "transition-transform duration-200 ease-emphasized",
        )}
      >
        <Icon name={completed ? "check" : "chevrons-right"} size="md" />
      </button>
    </div>
  );
}

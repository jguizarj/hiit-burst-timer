import type { ReactNode } from "react";

/**
 * Props for the CircularProgress component.
 */
interface CircularProgressProps {
  /**
   * Fraction of the circle to fill, from 0 to 1. Values outside that range are clamped.
   */
  progress: number;

  /**
   * Thickness of the ring, relative to the 100x100 viewBox.
   */
  strokeWidth?: number;

  /**
   * Extra classes for the wrapper, mainly to size the ring.
   */
  className?: string;

  /**
   * Classes for the unfilled part of the ring.
   */
  trackClassName?: string;

  /**
   * Classes for the filled part of the ring.
   */
  indicatorClassName?: string;

  /**
   * Content rendered at the center of the ring.
   */
  children?: ReactNode;
}

/**
 * Size of the square viewBox the ring is drawn in.
 */
const VIEW_BOX_SIZE = 100;

/**
 * CircularProgress Component
 *
 * Renders a circular progress bar that scales with its container, with its
 * children centered inside the ring.
 *
 * @param {CircularProgressProps} props - CircularProgress props.
 */
const CircularProgress = ({
  progress,
  strokeWidth = 6,
  className = "",
  trackClassName = "text-gray-200",
  indicatorClassName = "text-green-500",
  children,
}: CircularProgressProps) => {
  const center = VIEW_BOX_SIZE / 2;
  const radius = center - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;

  // Guard against NaN so the ring never disappears on an empty interval
  const safeProgress = Number.isFinite(progress) ? progress : 0;
  const clampedProgress = Math.min(1, Math.max(0, safeProgress));

  return (
    <div className={`relative aspect-square ${className}`}>
      <svg
        className="h-full w-full -rotate-90"
        viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`}
        aria-hidden="true"
      >
        <circle
          className={trackClassName}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
        />

        <circle
          className={indicatorClassName}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clampedProgress)}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
};

export default CircularProgress;

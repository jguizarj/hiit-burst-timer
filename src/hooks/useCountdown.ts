import { useState, useRef, useCallback, useEffect } from "react";

/**
 * Interface for the useCountdown hook return type.
 */
interface UseCountdownResult {
  /**
   * Time left in milliseconds.
   */
  msLeft: number;

  /**
   * Total duration of the countdown in milliseconds.
   */
  totalMs: number;

  /**
   * Fraction of the countdown already elapsed, from 0 to 1.
   */
  progress: number;

  /**
   * Whether the countdown is currently running.
   */
  isRunning: boolean;

  /**
   * Function to start the countdown.
   */
  start: () => void;

  /**
   * Function to pause the countdown.
   */
  pause: () => void;

  /**
   * Function to reset the countdown to the initial time.
   */
  reset: () => void;
}

/**
 * Returns a high-resolution timestamp if available, otherwise falls back to Date.now().
 * @returns {number} The current timestamp in milliseconds.
 */
const now = (): number => {
  return typeof performance !== "undefined" &&
    typeof performance.now === "function"
    ? performance.now()
    : Date.now();
};

/**
 * Interval, in milliseconds, of the fallback ticker. Animation frames are
 * suspended while the tab is hidden, so a timer keeps the countdown advancing
 * (throttled by the browser, but still accurate since every tick recomputes
 * the remaining time from the end timestamp).
 */
const FALLBACK_TICK_MS = 200;

/**
 * useCountdown hook for managing countdown timer logic with millisecond precision.
 *
 * @param {number} initialSeconds - Initial countdown time in seconds.
 * @param {Function} [onFinish] - Optional callback invoked when the countdown reaches zero.
 * @returns {UseCountdownResult} The countdown state and controls.
 */
const useCountdown = (
  initialSeconds: number,
  onFinish?: () => void,
): UseCountdownResult => {
  const totalMs = Math.max(0, Math.round(initialSeconds * 1000));

  const [msLeft, setMsLeft] = useState(totalMs);
  const [isRunning, setIsRunning] = useState(false);

  const frameRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const endTimeRef = useRef<number | null>(null);
  const msLeftRef = useRef(totalMs);
  const onFinishRef = useRef(onFinish);

  // Keep the latest callback in a ref so the ticker never calls a stale closure.
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  /**
   * Stores the remaining time in both the ref (read synchronously by the
   * controls) and the state (read by the UI).
   *
   * @param {number} ms - The remaining time in milliseconds.
   */
  const setRemaining = useCallback((ms: number) => {
    msLeftRef.current = ms;
    setMsLeft(ms);
  }, []);

  /**
   * Cancels the animation frame loop and the fallback ticker.
   */
  const stopTicking = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /**
   * Recomputes the remaining time from the end timestamp and finishes the
   * countdown once it reaches zero.
   *
   * @returns {boolean} Whether the countdown is still running.
   */
  const evaluate = useCallback((): boolean => {
    if (endTimeRef.current === null) {
      return false;
    }

    const remaining = Math.max(0, endTimeRef.current - now());
    setRemaining(remaining);

    if (remaining > 0) {
      return true;
    }

    // Cleared before the callback so a re-entrant tick cannot finish twice.
    endTimeRef.current = null;
    stopTicking();
    setIsRunning(false);

    if (onFinishRef.current) {
      onFinishRef.current();
    }

    return false;
  }, [setRemaining, stopTicking]);

  /**
   * Animation frame loop, used to repaint the remaining time smoothly.
   */
  const tick = useCallback(() => {
    if (!evaluate()) {
      return;
    }

    frameRef.current = requestAnimationFrame(tick);
  }, [evaluate]);

  /**
   * Starts the countdown timer.
   * Does nothing if the timer is already running or there is no time left.
   */
  const start = useCallback(() => {
    if (endTimeRef.current !== null || msLeftRef.current <= 0) {
      return;
    }

    endTimeRef.current = now() + msLeftRef.current;
    setIsRunning(true);

    stopTicking();
    frameRef.current = requestAnimationFrame(tick);
    timerRef.current = window.setInterval(evaluate, FALLBACK_TICK_MS);
  }, [evaluate, stopTicking, tick]);

  /**
   * Pauses the countdown timer, keeping the remaining time.
   */
  const pause = useCallback(() => {
    stopTicking();

    if (endTimeRef.current !== null) {
      setRemaining(Math.max(0, endTimeRef.current - now()));
      endTimeRef.current = null;
    }

    setIsRunning(false);
  }, [setRemaining, stopTicking]);

  /**
   * Resets the countdown timer to the initial time.
   */
  const reset = useCallback(() => {
    stopTicking();
    endTimeRef.current = null;
    setIsRunning(false);
    setRemaining(totalMs);
  }, [setRemaining, stopTicking, totalMs]);

  // Cleanup the tickers on unmount
  useEffect(() => {
    return () => {
      stopTicking();
    };
  }, [stopTicking]);

  // Reset the timer when the duration changes (`reset` is rebuilt with totalMs)
  useEffect(() => {
    reset();
  }, [reset]);

  return {
    msLeft,
    totalMs,
    progress: totalMs > 0 ? (totalMs - msLeft) / totalMs : 0,
    isRunning,
    start,
    pause,
    reset,
  };
};

export default useCountdown;

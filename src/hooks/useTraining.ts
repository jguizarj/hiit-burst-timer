import { useState, useCallback, useEffect, useRef } from "react";
import useCountdown from "./useCountdown";
import type { HiitInterval } from "../types/hiitInterval";
import type { Training } from "../types/training";

/**
 * Interface for the useTrainingCountdown hook return type.
 */
interface UseTrainingCountdownResult {
  /**
   * Time left in the current interval in milliseconds.
   */
  msLeft: number;

  /**
   * Duration of the current interval in milliseconds.
   */
  totalMs: number;

  /**
   * Fraction of the current interval already elapsed, from 0 to 1.
   */
  progress: number;

  /**
   * Whether the training is currently running.
   */
  isRunning: boolean;

  /**
   * The current interval being executed.
   */
  currentInterval: HiitInterval | null;

  /**
   * The next interval in the training.
   */
  nextInterval: HiitInterval | null;

  /**
   * Function to start the training.
   */
  startTraining: () => void;

  /**
   * Function to pause the training.
   */
  pauseTraining: () => void;

  /**
   * Function to reset the training to the initial state.
   */
  resetTraining: () => void;
}

/**
 * useTrainingCountdown hook for managing a HIIT training session.
 *
 * @param {Training} training - The training session data.
 * @returns {UseTrainingCountdownResult} The training state and controls.
 */
const useTraining = (training: Training): UseTrainingCountdownResult => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // Mirrors `isRunning` so the interval transition can read it without
  // re-running its effect (and restarting the countdown) on every pause.
  const isRunningRef = useRef(false);

  // Get the current and next interval
  const currentInterval = training.intervals[currentIndex] || null;
  const nextInterval = training.intervals[currentIndex + 1] || null;

  /**
   * Handles the end of the current interval and moves to the next one.
   * If at the last interval, stops the training.
   */
  const handleIntervalFinish = useCallback(() => {
    if (currentIndex >= training.intervals.length - 1) {
      isRunningRef.current = false;
      setIsRunning(false);
      return;
    }

    setCurrentIndex((prevIndex) => prevIndex + 1);
  }, [currentIndex, training.intervals.length]);

  // Countdown timer logic for the current interval
  const {
    msLeft,
    totalMs,
    progress,
    start: startCountdown,
    pause: pauseCountdown,
    reset: resetCountdown,
  } = useCountdown(
    currentInterval?.intervalDuration || 0,
    handleIntervalFinish,
  );

  /**
   * Starts the training session.
   */
  const startTraining = useCallback(() => {
    if (isRunning) {
      return;
    }

    isRunningRef.current = true;
    setIsRunning(true);
    startCountdown();
  }, [isRunning, startCountdown]);

  /**
   * Pauses the training session.
   */
  const pauseTraining = useCallback(() => {
    if (!isRunning) {
      return;
    }

    isRunningRef.current = false;
    setIsRunning(false);
    pauseCountdown();
  }, [isRunning, pauseCountdown]);

  /**
   * Resets the training session to the initial state.
   */
  const resetTraining = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    setCurrentIndex(0);
    resetCountdown();
  }, [resetCountdown]);

  // Load the new interval into the countdown and chain it while training runs
  useEffect(() => {
    resetCountdown();

    if (isRunningRef.current) {
      startCountdown();
    }
  }, [currentIndex, resetCountdown, startCountdown]);

  return {
    msLeft,
    totalMs,
    progress,
    isRunning,
    currentInterval,
    nextInterval,
    startTraining,
    pauseTraining,
    resetTraining,
  };
};

export default useTraining;

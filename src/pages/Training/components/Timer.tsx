import CircularProgress from "./CircularProgress";

/**
 * Props for the Timer component.
 */
interface TimerProps {
  /**
   * Time left in milliseconds.
   */
  msLeft: number;

  /**
   * Duration of the current interval in milliseconds.
   */
  totalMs: number;
}

/**
 * Timer Component
 *
 * Shows the time left as mm:ss.cc inside a circular progress bar that
 * empties as the interval runs out.
 *
 * @param {TimerProps} props - Timer props.
 */
const Timer = ({ msLeft, totalMs }: TimerProps) => {
  const safeMsLeft = Math.floor(Math.max(0, msLeft));

  // Format msLeft as mm:ss.mmm
  const totalSeconds = Math.floor(safeMsLeft / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = safeMsLeft % 1000;

  const formattedMinutes = minutes.toString().padStart(2, "0");
  const formattedSeconds = seconds.toString().padStart(2, "0");
  const formattedMilliseconds = milliseconds.toString().padStart(3, "0");
  const formattedTime = `${formattedMinutes}:${formattedSeconds}`;

  // The ring tracks the time left, so it empties as the interval progresses
  const remainingProgress = totalMs > 0 ? safeMsLeft / totalMs : 0;

  return (
    <div className="bg-opacity-80 w-full max-w-xs rounded-lg bg-white px-6 py-6 shadow-xl sm:max-w-sm md:max-w-md">
      <CircularProgress
        progress={remainingProgress}
        className="mx-auto w-full max-w-[15rem] sm:max-w-[17rem] md:max-w-[19rem]"
        trackClassName="text-gray-200"
        indicatorClassName="text-green-500"
      >
        <div className="flex items-baseline font-bold text-gray-800 tabular-nums">
          <span className="text-5xl sm:text-6xl md:text-7xl">
            {formattedTime}
          </span>
          <span className="text-2xl text-gray-500 sm:text-3xl md:text-4xl">
            .{formattedMilliseconds}
          </span>
        </div>
      </CircularProgress>
    </div>
  );
};

export default Timer;

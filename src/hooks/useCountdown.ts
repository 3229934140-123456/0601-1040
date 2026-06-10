import { useState, useEffect, useCallback, useRef } from "react";

export function useCountdown(initialTime: number, autoStart = false) {
  const [timeRemaining, setTimeRemaining] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const start = useCallback(() => {
    setIsRunning(true);
    setIsFinished(false);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback((newTime?: number) => {
    setIsRunning(false);
    setIsFinished(false);
    setTimeRemaining(newTime ?? initialTime);
  }, [initialTime]);

  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      intervalRef.current = window.setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeRemaining]);

  const progress = initialTime > 0 ? (timeRemaining / initialTime) * 100 : 0;
  const isUrgent = timeRemaining <= 10 && timeRemaining > 0;

  return {
    timeRemaining,
    isRunning,
    isFinished,
    progress,
    isUrgent,
    start,
    pause,
    reset,
    setTimeRemaining,
  };
}

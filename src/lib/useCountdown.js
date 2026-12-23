import { useEffect, useEffectEvent, useState } from "react";

const TICK_MS = 100;

/**
 * `running` iken geriye sayar, sekme gizliyken durur.
 * Yeni tur için `reset` çağrılır.
 */
export function useCountdown({ running, onTick, onEnd }) {
  const [timeLeft, setTimeLeft] = useState(0);
  const handleTick = useEffectEvent((seconds) => onTick?.(seconds));
  const handleEnd = useEffectEvent(() => onEnd());
  const getStart = useEffectEvent(() => timeLeft);

  useEffect(() => {
    if (!running) return undefined;
    let remainingMs = getStart() * 1000;
    let previous = performance.now();

    const timer = setInterval(() => {
      const now = performance.now();
      if (!document.hidden) remainingMs = Math.max(0, remainingMs - (now - previous));
      previous = now;

      const seconds = remainingMs / 1000;
      setTimeLeft(seconds);
      handleTick(seconds);
      if (remainingMs === 0) {
        clearInterval(timer);
        handleEnd();
      }
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [running]);

  return { timeLeft, reset: setTimeLeft };
}

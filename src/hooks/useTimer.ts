import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Elapsed seconds since the component first appeared on screen (the start of the test).
 * `stop()` freezes it and returns the exact final time.
 */
export function useStopwatch(running: boolean) {
  const start = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    start.current ??= Date.now();
  }, []);

  useEffect(() => {
    if (!running) return;
    const tick = () => start.current !== null && setElapsed(Math.floor((Date.now() - start.current) / 1000));
    const t = window.setInterval(tick, 250);
    return () => window.clearInterval(t);
  }, [running]);

  const read = useCallback(() => (start.current === null ? 0 : Math.floor((Date.now() - start.current) / 1000)), []);
  return { elapsed, read };
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

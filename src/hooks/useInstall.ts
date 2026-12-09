import { useEffect, useState, useSyncExternalStore } from 'react';
import { detectPlatform, installState, isStandalone, subscribeInstall, type Platform } from '../lib/install';

let snapshot = installState();
const getSnapshot = () => {
  const next = installState();
  if (next.canPrompt !== snapshot.canPrompt || next.installed !== snapshot.installed) snapshot = next;
  return snapshot;
};

export function useInstall(): { platform: Platform; standalone: boolean; canPrompt: boolean; installed: boolean } {
  const state = useSyncExternalStore(subscribeInstall, getSnapshot);
  const [platform] = useState(() => detectPlatform());
  const [standalone, setStandalone] = useState(isStandalone);
  useEffect(() => {
    const mq = window.matchMedia('(display-mode: standalone)');
    const on = () => setStandalone(isStandalone());
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return { platform, standalone, ...state };
}

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { InstallSheet, type SheetClose } from '../components/InstallSheet';
import { detectPlatform, isStandalone, neverShowGuide, shouldAutoShow, snoozeGuide } from '../lib/install';

const AUTO_DELAY_MS = 4000;

const Ctx = createContext<{ openGuide: () => void }>({ openGuide: () => {} });

/**
 * Shows the install guide a few seconds after a first visit on a phone (never when
 * already installed, and not in the middle of a test), and lets Settings open it.
 */
export function InstallGuideProvider({ busy, children }: { busy: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'auto' | 'manual'>('auto');
  const eligible = useRef(!isStandalone() && detectPlatform() !== 'desktop' && shouldAutoShow());

  useEffect(() => {
    if (!eligible.current || busy || open) return;
    const t = window.setTimeout(() => {
      if (isStandalone()) return;
      eligible.current = false;
      setMode('auto');
      setOpen(true);
    }, AUTO_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [busy, open]);

  const close = useCallback((choice: SheetClose) => {
    if (choice === 'never') neverShowGuide();
    else snoozeGuide();
    setOpen(false);
  }, []);

  const openGuide = useCallback(() => {
    eligible.current = false;
    setMode('manual');
    setOpen(true);
  }, []);

  return (
    <Ctx.Provider value={{ openGuide }}>
      {children}
      <InstallSheet open={open} mode={mode} onClose={close} />
    </Ctx.Provider>
  );
}

export const useInstallGuide = () => useContext(Ctx);

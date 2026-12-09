import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { readJSON, writeJSON } from '../lib/storage';

export type Theme = 'system' | 'light' | 'dark';
export type TextSize = 'small' | 'medium' | 'large' | 'xlarge';

export interface Settings {
  includeCommercial: boolean;
  theme: Theme;
  textSize: TextSize;
}

const KEY = 'mo-permit:settings';
const defaults: Settings = { includeCommercial: false, theme: 'system', textSize: 'medium' };

export const TEXT_SCALE: Record<TextSize, string> = {
  small: '93.75%',
  medium: '100%',
  large: '112.5%',
  xlarge: '125%',
};

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => readJSON(KEY, defaults));

  useEffect(() => {
    writeJSON(KEY, settings);
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.style.fontSize = TEXT_SCALE[settings.textSize];
  }, [settings]);

  const update = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));
  return <SettingsContext.Provider value={{ settings, update }}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}

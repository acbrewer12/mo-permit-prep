/**
 * Install (add to home screen) support: platform detection, the Android
 * beforeinstallprompt event, and the "Got it" / "Don't show again" choice.
 */
import { readJSON, writeJSON } from './storage';

export type Platform = 'ios-safari' | 'ios-other' | 'android' | 'desktop';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function detectPlatform(ua = navigator.userAgent, maxTouch = navigator.maxTouchPoints ?? 0, platform = navigator.platform): Platform {
  // iPadOS 13+ reports itself as a Mac, so check for touch too.
  const ios = /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && maxTouch > 1);
  if (ios) {
    const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|YaBrowser|DuckDuckGo|FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok/i.test(ua);
    return !otherBrowser && /Safari/.test(ua) ? 'ios-safari' : 'ios-other';
  }
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

// ---- beforeinstallprompt (Chrome, Edge, Samsung Internet on Android) ----
let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Call once at startup, before React renders, so the event isn't missed. */
export function listenForInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // keep the browser's mini-infobar from showing; we offer our own button
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    emit();
  });
}

export const installState = () => ({ canPrompt: deferred !== null, installed });

export function subscribeInstall(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferred) return 'unavailable';
  const e = deferred;
  deferred = null; // the event can only be used once
  emit();
  await e.prompt();
  const { outcome } = await e.userChoice;
  if (outcome === 'accepted') installed = true;
  emit();
  return outcome;
}

// ---- "Got it" / "Don't show again" ----
const KEY = 'mo-permit:install-guide';
export const SNOOZE_DAYS = 7;

interface GuidePref {
  never?: boolean;
  snoozedAt?: number;
}

export function shouldAutoShow(now = Date.now()): boolean {
  const p = readJSON<GuidePref>(KEY, {});
  if (p.never) return false;
  if (p.snoozedAt && now - p.snoozedAt < SNOOZE_DAYS * 86_400_000) return false;
  return true;
}

export const snoozeGuide = () => writeJSON(KEY, { snoozedAt: Date.now() });
export const neverShowGuide = () => writeJSON(KEY, { never: true });

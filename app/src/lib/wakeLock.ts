import { Capacitor } from '@capacitor/core';
import { KeepAwake } from '@capacitor-community/keep-awake';

// Hält den Bildschirm wach (Screen Wake Lock API, Safari ab iOS 16.4 nach meinem Kenntnisstand).
// Geht die Seite in den Hintergrund, gibt der Browser die Sperre frei; beim Zurückkehren wird sie neu angefordert.
type Sentinel = { release: () => Promise<void> };

export const isNativeApp = (): boolean => Capacitor.isNativePlatform();

export const wakeLockSupported = (): boolean => isNativeApp() || typeof navigator !== 'undefined' && 'wakeLock' in navigator;

// Gibt eine Funktion zum Freigeben zurück. `onState` meldet, ob die Sperre gerade aktiv ist.
export function keepAwake(onState: (active: boolean) => void): () => void {
  if (isNativeApp()) {
    // In der iPhone-App übernimmt das iOS selbst (zuverlässiger als die Browser-Funktion).
    KeepAwake.keepAwake().then(() => onState(true), () => onState(false));
    return () => { KeepAwake.allowSleep().catch(() => {}); };
  }
  if (!wakeLockSupported()) {
    onState(false);
    return () => {};
  }
  let sentinel: Sentinel | null = null;
  let stopped = false;

  const request = async () => {
    try {
      const s = (await (navigator as unknown as { wakeLock: { request: (t: 'screen') => Promise<Sentinel> } }).wakeLock.request('screen'));
      if (stopped) {
        await s.release();
        return;
      }
      sentinel = s;
      onState(true);
    } catch {
      onState(false);
    }
  };
  const onVisible = () => {
    if (document.visibilityState === 'visible' && !stopped) request();
  };

  request();
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    stopped = true;
    document.removeEventListener('visibilitychange', onVisible);
    sentinel?.release().catch(() => {});
    sentinel = null;
  };
}

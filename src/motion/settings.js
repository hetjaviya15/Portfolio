import { useSyncExternalStore } from 'react';

export const motionTiming = {
  ease: [0.2, 0.8, 0.2, 1],
  micro: 0.18,
  hover: 0.26,
  reveal: 0.52,
  section: 0.72,
  stagger: 0.065,
  spring: { type: 'spring', stiffness: 240, damping: 28, mass: 0.65 },
};
// Shared timing for surfaces opened by a click or keyboard shortcut.
export function usePanelMotion(distance = 10, scale = 1) {
  const quiet = useQuietMotion();
  return {
    initial: { opacity: 0, y: quiet ? 0 : distance, scale: quiet ? 1 : scale },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: quiet ? 0 : 0.32, ease: motionTiming.ease },
    exit: {
      opacity: 0, y: quiet ? 0 : distance * 0.6, scale: quiet ? 1 : scale,
      transition: { duration: quiet ? 0 : 0.22, ease: [0.4, 0, 0.6, 1] },
    },
  };
}

export const revealItem = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: motionTiming.reveal, ease: motionTiming.ease },
  },
};
export const staggerGroup = {
  hidden: {},
  visible: { transition: { staggerChildren: motionTiming.stagger } },
};

function mediaPreference(query) {
  const media = window.matchMedia(query);
  const subscribe = (notify) => {
    media.addEventListener('change', notify);
    return () => media.removeEventListener('change', notify);
  };
  return () =>
    useSyncExternalStore(
      subscribe,
      () => media.matches,
      () => false
    );
}
export const useQuietMotion = mediaPreference('(prefers-reduced-motion: reduce)');
export const useFineMotion = mediaPreference(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
);

const ambientEvents = new EventTarget();
let manuallyPaused = false,
  overlayOpen = false;

export function setOverlayOpen(value) {
  overlayOpen = value;
  ambientEvents.dispatchEvent(new Event('change'));
}
export function toggleAmbientMotion() {
  manuallyPaused = !manuallyPaused;
  document.documentElement.toggleAttribute('data-motion-paused', manuallyPaused);
  ambientEvents.dispatchEvent(new Event('change'));
}
const subscribeAmbient = (notify) => {
  document.addEventListener('visibilitychange', notify);
  ambientEvents.addEventListener('change', notify);
  return () => {
    document.removeEventListener('visibilitychange', notify);
    ambientEvents.removeEventListener('change', notify);
  };
};
export function useAmbientPaused() {
  return useSyncExternalStore(
    subscribeAmbient,
    () => manuallyPaused,
    () => false
  );
}
export function usePageVisible() {
  return useSyncExternalStore(
    subscribeAmbient,
    () => !document.hidden && !overlayOpen && !manuallyPaused,
    () => true
  );
}

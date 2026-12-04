import { useLayoutEffect } from 'react';

import { setOverlayOpen } from './settings';

let locks = 0,
  previousOverflow = '';
export default function useDialog(ref, opener, afterClose) {
  useLayoutEffect(() => {
    const el = ref.current,
      previous = opener?.isConnected ? opener : document.activeElement;
    if (locks++ === 0) {
      setOverlayOpen(true);
      previousOverflow = document.documentElement.style.overflow;
      const root = document.documentElement;
      const widthBeforeLock = root.clientWidth;
      root.style.overflow = 'hidden';
      root.style.setProperty('--overlay-viewport-growth', (root.clientWidth - widthBeforeLock) + 'px');
    }
    el.showModal();
    function wrapFocus(event) {
      if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey) return;
      const controls = Array.from(
        el.querySelectorAll('button,input,select,textarea,a[href],[tabindex]'),
      ).filter(
        (node) =>
          node.tabIndex >= 0 &&
          !node.disabled &&
          !node.closest('[inert]') &&
          node.getClientRects().length,
      );
      const first = controls[0],
        last = controls.at(-1);
      const end = event.shiftKey ? first : last;
      if (end && (document.activeElement === end || document.activeElement === el)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    el.addEventListener('keydown', wrapFocus);
    return () => {
      el.removeEventListener('keydown', wrapFocus);
      el.close();
      if (--locks === 0) {
        document.documentElement.style.overflow = previousOverflow;
        document.documentElement.style.removeProperty('--overlay-viewport-growth');
        setOverlayOpen(false);
      }
      if (previous?.isConnected) previous.focus({ preventScroll: true });
      // Run navigation after the native dialog has released focus.
      if (afterClose) queueMicrotask(afterClose);
    };
  }, [ref, opener, afterClose]);
}

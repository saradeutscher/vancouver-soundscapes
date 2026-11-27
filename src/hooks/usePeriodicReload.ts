import { useEffect } from 'react';

import { ACTIVITY_EVENTS, isAudioPlaying } from '../utils/kioskActivity';

const RELOAD_INTERVAL_MS = 2 * 60 * 60 * 1000; // 2 hours
const SAFE_QUIET_GAP_MS = 8 * 1000; // wait for an 8s quiet gap before reloading

/**
 * Forces a full page reload roughly every RELOAD_INTERVAL_MS, regardless of
 * route (including the homepage, unlike useIdleRedirect). This is a hygiene
 * measure for the iPad kiosk deployment: since this is a single-page app that
 * can otherwise run for days without ever doing a real navigation, a periodic
 * hard reload clears accumulated JS heap/DOM/accessibility-tree state that a
 * client-side route change never resets.
 *
 * The reload doesn't fire the moment the interval elapses — it waits for a
 * brief gap (no activity, no audio playing) so it never interrupts someone
 * using the site
 */
export function usePeriodicReload() {
  useEffect(() => {
    let isDue = false;
    let quietTimer: ReturnType<typeof setTimeout> | undefined;

    const scheduleQuietCheck = () => {
      clearTimeout(quietTimer);
      quietTimer = setTimeout(() => {
        if (isAudioPlaying()) {
          // Still playing — check again shortly instead of reloading mid-playback
          scheduleQuietCheck();
          return;
        }
        window.location.reload();
      }, SAFE_QUIET_GAP_MS);
    };

    const handleActivity = () => {
      // Any activity resets the quiet window, but only matters once we're due
      if (isDue) scheduleQuietCheck();
    };

    const becomeDue = () => {
      isDue = true;
      scheduleQuietCheck();
    };

    const dueTimer = setTimeout(becomeDue, RELOAD_INTERVAL_MS);

    ACTIVITY_EVENTS.forEach(event =>
      window.addEventListener(event, handleActivity, { passive: true })
    );

    return () => {
      clearTimeout(dueTimer);
      clearTimeout(quietTimer);
      ACTIVITY_EVENTS.forEach(event => window.removeEventListener(event, handleActivity));
    };
  }, []);
}

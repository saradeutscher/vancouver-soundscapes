// Shared activity-detection helpers for the iPad kiosk deployment, used by
// both useIdleRedirect (navigate home after inactivity) and usePeriodicReload
// (periodic reload during a quiet moment).

// Events that will count as user activity on an iPad, plus VoiceOver-driven
// activity: `click` from double-tap-to-activate and `focusin` from VoiceOver
// moving focus to a natively-focusable element during swipe navigation.
export const ACTIVITY_EVENTS = [
  'touchstart',
  'touchend',
  'touchmove',
  'keydown',
  'pointerdown',
  'pointermove',
  'scroll',
  'click',
  'focusin',
] as const;

// Check if an <audio> element is currently playing
export const isAudioPlaying = () => {
  return Array.from(document.querySelectorAll('audio')).some(
    audio => !audio.paused && !audio.ended
  );
};

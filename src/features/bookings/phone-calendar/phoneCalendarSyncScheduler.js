/** @type {(() => void | Promise<void>) | null} */
let refresh = null;
let timer = null;
let pending = false;

/**
 * @param {() => void | Promise<void>} next
 * @returns {() => void}
 */
export function registerPhoneCalendarRefresh(next) {
  refresh = next;
  if (pending) {
    pending = false;
    void refresh();
  }
  return () => {
    if (refresh === next) {
      refresh = null;
    }
  };
}

/** Coalesce booking changes into one calendar update. */
export function requestPhoneCalendarRefresh() {
  pending = true;
  clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    if (!refresh) {
      return;
    }
    pending = false;
    void refresh();
  }, 400);
}

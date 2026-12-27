const TYPING =
  "input, textarea, select, [contenteditable='true'], [role='menu'], [role='dialog'], [role='listbox'], [role='tablist'], video";

export const busyWithKeys = (target: EventTarget | null) =>
  target instanceof Element && target.closest(TYPING) !== null;

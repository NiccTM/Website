/* What ScrollToTop should do after a navigation, as a pure decision so every
   branch can be unit-tested without a DOM.

   first     true on the first effect run after mount (the prerendered load)
   hash      location.hash, '' when there is none
   navType   'PUSH' | 'REPLACE' | 'POP'
   hasSaved  a scroll position was saved for this history entry
   scrollY   window.scrollY at the time

   Returns:
     'hash-pin-only'  first load with a hash and the reader already scrolled:
                      never move them; the caller may only pin the target in
                      place if it is already near the top of the viewport
     'hash'           go to the hash target (to the top first unless this is
                      the first load), then poll for it and pin it
     'none'           first load, no hash: leave the scroll position alone
     'restore'        Back/Forward to an entry with a saved position
     'top'            any other navigation: scroll to the top */
export function scrollPlan({ first, hash, navType, hasSaved, scrollY }) {
  if (hash) return first && scrollY > 0 ? 'hash-pin-only' : 'hash'
  if (first) return 'none'
  if (navType === 'POP' && hasSaved) return 'restore'
  return 'top'
}

/* On a first load with a hash, whether ScrollToTop may hold the target in
   place while lazy sections above it render. Only when the browser's own
   anchor jump put it there: the target is at the top of the viewport, or the
   page could not scroll far enough to put it there (a section near the end of
   the page: the jump is clamped at the bottom and the target is in view).
   A reader who scrolled elsewhere is left alone. R11 final acceptance:
   /hobbies#section-vinyl lost its place when the signal chain above it
   loaded, because only the first case was recognised.

   top           target.getBoundingClientRect().top
   viewport      window.innerHeight
   scrollY       window.scrollY
   scrollHeight  document.documentElement.scrollHeight */
export function mayPinAnchor({ top, viewport, scrollY, scrollHeight }) {
  if (Math.abs(top) < 160) return true
  const atBottom = scrollY + viewport >= scrollHeight - 2
  return atBottom && top >= 0 && top < viewport
}

/* Whether a scroll event may be saved as the position of history entry
   `entryKey`. Only while the browser's current entry is still that entry
   (R11 final review): following a link to a shorter page, the browser clamps
   scrollY to 0 and fires a scroll event before React has detached the old
   entry's listener, which overwrote the saved position with 0, so Back always
   landed at the top. React Router writes the new entry's key into
   history.state when it pushes, before the next page renders; the first entry
   has no state and is keyed 'default'. */
export function mayRecordScroll(historyState, entryKey) {
  return (historyState?.key ?? 'default') === entryKey
}

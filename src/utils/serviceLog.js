/* Groups the Hobbies repair photos into service-log entries.

   Consecutive images with the same note are one job and one entry (three
   laptops given the same job share a note that says so). An image with no
   note -- the CD player, whose write-up is its own page -- always stands
   alone. Used by HardwareDiagnostics, which draws the log; kept in its own
   module so tests can check the grouping without rendering. */
export function serviceEntries(images) {
  const out = []
  for (const img of images) {
    const last = out[out.length - 1]
    if (last && img.note && last.note === img.note) last.images.push(img)
    else out.push({ note: img.note, images: [img] })
  }
  return out
}

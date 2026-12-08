/* A numbered section of a technical document: "§ 01" in the readout face, a
   sentence-case grotesk title, then the prose (the site-wide section signature,
   docs/design/DESIGN-FOUNDATIONS.md section 8). Shared by the long-form routes
   (reference, CD repair, about, colophon) so their headings stay identical.

   split  -- the title sits in a narrow left column and the prose runs in the
             wide right column at a 68ch measure; on a phone the two stack.
             Used where the article has the full content width to itself.
   stacked (default) -- title above prose, for routes whose prose already
             lives in a column beside a side panel.

   Static, not a scroll reveal: content that starts at opacity 0 is invisible
   to the prerendered page and to anything that reads the HTML without
   running it. `id` must be unique on the page; it labels the section.

   `n` is optional (R11). Numbering is for documents a reader navigates or
   cross-references (case studies, the reference write-up, the CD service
   record, the colophon); About is five short prose sections, so it has
   rules and titles but no numbers. */
export default function DocSection({ id, n, title, split = false, className = '', children }) {
  const label = (
    <>
      {n && <p aria-hidden="true" className="section-no mb-1">§ {n}</p>}
      <h2 id={id} className={`section-title${split ? '' : ' mb-3'}`}>
        {title}
      </h2>
    </>
  )

  if (split) {
    return (
      <section aria-labelledby={id} className={`grid gap-x-10 gap-y-3 md:grid-cols-[13rem_minmax(0,1fr)] py-8 ${className}`} style={{ borderTop: '1px solid var(--seam)' }}>
        <div>{label}</div>
        <div className="max-w-[68ch] min-w-0">{children}</div>
      </section>
    )
  }

  return (
    <section aria-labelledby={id} className={`pt-5 ${className}`} style={{ borderTop: '1px solid var(--seam)' }}>
      {label}
      {children}
    </section>
  )
}

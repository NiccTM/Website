/* The text alternative for a video: what is said and heard (the caption cues,
   as a transcript) and what is shown (a timed description). Collapsed by
   default so it costs no space until it is wanted; a <details> needs no
   script, so it also works before hydration and without JavaScript.

   WCAG 1.2.3 (A) is met by this description. 1.2.5 (AA) asks for audio
   description in the video itself; see the Release 11 acceptance report for
   why that is recorded as an open item rather than claimed here. */
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

export default function MediaTranscript({ media, title }) {
  return (
    <details className="transcript mt-3 max-w-[68ch]">
      <summary className="text-link text-sm cursor-pointer">
        Transcript and description<span className="sr-only">: {title}</span>
      </summary>
      <div className="mt-3 text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
        {media.cues && (
          <>
            <p className="legend mb-1" style={{ color: 'var(--text-muted)' }}>Sound</p>
            <ol className="mb-4">
              {media.cues.map(([a, , text]) => (
                <li key={a} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3">
                  <span className="font-readout" style={{ color: 'var(--text-muted)' }}>{clock(a)}</span>
                  <span>{text.replace(/\n/g, ' ')}</span>
                </li>
              ))}
            </ol>
          </>
        )}
        <p className="legend mb-1" style={{ color: 'var(--text-muted)' }}>Picture</p>
        {Array.isArray(media.description) ? (
          <ol className="mb-4">
            {media.description.map(([when, text]) => (
              <li key={when + text.slice(0, 12)} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3">
                <span className="font-readout" style={{ color: 'var(--text-muted)' }}>{when}</span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mb-4">{media.description}</p>
        )}
        {media.method && <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{media.method}</p>}
      </div>
    </details>
  )
}

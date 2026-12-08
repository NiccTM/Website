// Writes the WebVTT caption files in public/ from src/data/mediaTranscripts.js,
// so the captions and the on-page transcripts come from one source.
// Usage: node scripts/gen-captions.mjs
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MEDIA, toVtt } from '../src/data/mediaTranscripts.js'

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
for (const [key, m] of Object.entries(MEDIA)) {
  if (!m.vtt) continue
  writeFileSync(join(PUBLIC, m.vtt), toVtt(m.cues), 'utf8')
  console.log(`${key}: public${m.vtt} (${m.cues.length} cues)`)
}

import { Suspense } from 'react'
import { lazyWithReload } from '../utils/lazyWithReload'
import { usePageMeta } from '../hooks/usePageMeta'
import PageHeader     from '../components/layout/PageHeader'
import ProjectGallery from '../components/ui/ProjectGallery'
import WhenVisible from '../components/ui/WhenVisible'
import ErrorBoundary  from '../components/ui/ErrorBoundary'
import { MEDIA } from '../data/mediaTranscripts'

function SectionFallback() {
  return (
    <div className="px-5 py-10 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full">
      <div className="h-64 panel-recessed animate-pulse" />
    </div>
  )
}

const ProjectVideo = lazyWithReload(() => import('../components/media/ProjectVideo'))
const EcoSortDemo  = lazyWithReload(() => import('../components/ml/EcoSortDemo'))
/* Moved off the home page. Feeble Presence already has a card in the gallery
   above, so its architecture diagram belongs with it rather than being the
   landing page's main content. */
const SystemArchitecture = lazyWithReload(() => import('../components/diagrams/SystemArchitecture'))

/* The demonstrations: things to watch or try, after the catalogue. Each
   keeps its own component; this only gives them one numbered section. */
const GUTTER = 'px-5 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full'

export default function ProjectsPage() {
  usePageMeta('Projects', 'Competitive design, professional practice, audio systems and software projects: UBC Okanagan coursework, engineering team work, measurement-driven audio and personal software.')
  return (
    <>
      {/* This route had no page heading at all, and so no h1 -- it opened
          straight into the gallery's own section labels. */}
      <section className="px-5 pt-12 pb-0 sm:px-8 md:px-14 lg:px-20 xl:px-28 tv:px-40 max-w-[1600px] tv:max-w-[2400px] mx-auto w-full">
        <PageHeader
          eyebrow="Competition · Coursework · Software"
          title="Projects"
          intro="Competition hardware, coursework that outgrew the assignment, and the software I write around it. Where a figure is calculated rather than measured, the entry says so."
        />
      </section>

      <ProjectGallery />

      <div className={GUTTER}>
        <div className="section-rule pt-6 pb-2">
          <p className="section-no" aria-hidden="true">§ 03</p>
          <h2 className="section-title mt-1">Demonstrations</h2>
          <p className="section-note mt-3 !max-w-[60ch]">A SolidWorks assembly video, the EcoSort classifier you can run on your own photograph, and the Feeble Presence architecture.</p>
        </div>
      </div>

      {/* DeLorean video */}
      <div id="section-delorean">
        <ErrorBoundary label="DeLorean Video">
          <Suspense fallback={<SectionFallback />}>
            <ProjectVideo
              src="/videos/APSC 171-2024-T1C4-16-SW_cmp.mp4"
              /* A frame from the video itself (96 s, the assembled car), not the
                 old front render, which was almost entirely black and read as
                 an empty player. 53 KB JPEG against the 293 KB PNG. */
              poster="/videos/delorean-poster.jpg"
              title="DMC DeLorean assembly"
              media={MEDIA.delorean}
            />
          </Suspense>
        </ErrorBoundary>
      </div>

      {/* EcoSort ML */}
      <ErrorBoundary label="EcoSort ML Demo">
        <WhenVisible>
          <Suspense fallback={<SectionFallback />}>
            <EcoSortDemo sectionId="section-ecosort" />
          </Suspense>
        </WhenVisible>
      </ErrorBoundary>

      {/* Feeble Presence architecture. WhenVisible, because lazy() alone only
          splits the chunk -- mounting it on first render still downloads React
          Flow immediately, at the bottom of a page whose LCP is at the top. */}
      <ErrorBoundary label="Feeble Presence Architecture">
        <WhenVisible>
          <Suspense fallback={<SectionFallback />}>
            <SystemArchitecture />
          </Suspense>
        </WhenVisible>
      </ErrorBoundary>

      <div className="h-6" />
    </>
  )
}

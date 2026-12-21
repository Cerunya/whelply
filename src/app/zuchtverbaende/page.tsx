import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { VERBAENDE, verbandId } from '@/lib/verbaende'

export const metadata: Metadata = {
  title: 'Zuchtverbände und Hundevereine | Whelply',
  description: 'Übersicht der Zuchtverbände und Hundevereine, die von Züchtern auf Whelply angegeben werden können.',
}

export default function ZuchtverbaendePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-cream">
        <section className="relative overflow-hidden bg-forest px-4 py-16 sm:py-20">
          <div className="pointer-events-none absolute inset-0 opacity-[0.045]" aria-hidden="true">
            <svg className="h-full w-full text-white" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice">
              <g fill="currentColor" transform="translate(90 70) rotate(-18 60 60)">
                <ellipse cx="60" cy="82" rx="28" ry="34" /><ellipse cx="20" cy="46" rx="13" ry="18" /><ellipse cx="48" cy="25" rx="13" ry="18" /><ellipse cx="78" cy="25" rx="13" ry="18" /><ellipse cx="106" cy="46" rx="13" ry="18" />
              </g>
              <g fill="currentColor" transform="translate(610 100) rotate(18 60 60)">
                <ellipse cx="60" cy="82" rx="28" ry="34" /><ellipse cx="20" cy="46" rx="13" ry="18" /><ellipse cx="48" cy="25" rx="13" ry="18" /><ellipse cx="78" cy="25" rx="13" ry="18" /><ellipse cx="106" cy="46" rx="13" ry="18" />
              </g>
            </svg>
          </div>
          <div className="relative mx-auto max-w-6xl">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-honey-light">Verbände & Hundevereine</p>
            <h1 className="font-serif text-4xl font-bold text-white sm:text-5xl">Zuchtverbände im Überblick</h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
              Diese nationalen und internationalen Organisationen können Züchter bei ihren Angaben zur Zucht auf Whelply auswählen.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <div className="mb-8 max-w-3xl">
            <h2 className="font-serif text-2xl font-bold text-stone-900">{VERBAENDE.length} Organisationen</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">Von Rassezuchtvereinen bis zu internationalen Dachverbänden – alphabetisch nach Kürzel sortiert.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VERBAENDE.map((verband) => {
              const [abbreviation, ...nameParts] = verband.label.split(' — ')
              return (
                <article
                  id={verbandId(verband.value)}
                  key={verband.value}
                  className="scroll-mt-28 rounded-2xl border border-cream-deep bg-white p-6 shadow-[4px_4px_0_#EDE4CE] target:border-honey target:shadow-[4px_4px_0_#C8861A]"
                >
                  <p className="font-serif text-2xl font-bold text-forest">{abbreviation}</p>
                  <h3 className="mt-2 text-sm font-semibold leading-relaxed text-stone-700">{nameParts.join(' — ')}</h3>
                </article>
              )
            })}
          </div>
          <p className="mt-10 max-w-3xl text-xs leading-relaxed text-stone-400">
            Die Übersicht stellt die bei Whelply auswählbaren Organisationen dar. Einzelheiten zur Mitgliedschaft eines Züchters findest du in dessen Profil beziehungsweise beim jeweiligen Verband.
          </p>
        </section>
      </main>
      <Footer />
    </>
  )
}

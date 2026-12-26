import React from 'react'
import { sampleImages } from '../assets/assets'

const AboutSection = () => {
  const featured = sampleImages[5]

  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="overflow-hidden rounded-2xl bg-slate-100 aspect-square max-w-md mx-auto w-full lg:max-w-none">
          <img
            src={featured.src}
            alt={featured.alt}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
            About Imagify
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Create AI-powered visuals without complex tools
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600">
            Imagify is designed to make visual creation accessible to everyone—whether you are mocking up product concepts, illustrating articles, or exploring fresh creative directions.
          </p>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Instead of navigating steep learning curves or spending hours searching stock libraries, simply type a concise description. Imagify handles composition, lighting, and detail so you can focus on the idea itself.
          </p>
        </div>
      </div>
    </section>
  )
}

export default AboutSection

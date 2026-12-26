import React, { useEffect, useState } from 'react'
import { sampleImages } from '../assets/assets'

const rotatingWords = ['images', 'artwork', 'visuals', 'concepts']

const Hero = ({ onGenerateClick }) => {
  const [wordIndex, setWordIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % rotatingWords.length)
    }, 2400)
    return () => clearInterval(interval)
  }, [])

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-24"
    >
      {/* Subtle ambient top gradient */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-112 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.09),_transparent_70%)]"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
          AI Text-to-Image Generator
        </p>

        <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Turn text into{' '}
          <span
            key={rotatingWords[wordIndex]}
            className="animate-word-reveal inline-block text-blue-600"
          >
            {rotatingWords[wordIndex]}
          </span>
          <br className="hidden sm:block" /> in seconds.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Unleash your creativity with AI. Describe what you imagine in plain words and watch Imagify transform your prompt into studio-quality visuals.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={onGenerateClick}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-slate-900 px-8 py-3.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-slate-800 hover:shadow"
          >
            Generate Images
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>

          <a
            href="#showcase"
            className="inline-flex items-center px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            View sample gallery
          </a>
        </div>

        {/* Clean visual preview strip */}
        <div className="mt-14 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
          {sampleImages.map((img) => (
            <div
              key={img.id}
              className="group overflow-hidden rounded-xl bg-slate-100 aspect-square"
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="eager"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-400">
          Sample visuals illustrating prompts created with Imagify
        </p>
      </div>
    </section>
  )
}

export default Hero

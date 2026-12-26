import React from 'react'

const FinalCTA = ({ onGenerateClick }) => {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-slate-900 px-6 py-14 text-center text-white sm:px-12 sm:py-16">
        <h2 className="mx-auto max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
          See the magic. Start creating today.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
          Describe your next concept in plain English and turn it into high-resolution imagery in seconds.
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={onGenerateClick}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-slate-900 transition-transform hover:scale-[1.02] hover:bg-slate-100"
          >
            Generate Images
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}

export default FinalCTA

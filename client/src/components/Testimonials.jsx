import React from 'react'
import { testimonialsData } from '../assets/assets'

const Testimonials = () => {
  return (
    <section className="border-t border-slate-200/70 bg-white py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Built for creators &amp; teams
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            Sample creator stories illustrating how Imagify supports everyday design workflows.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {testimonialsData.map((item) => (
            <figure
              key={item.name}
              className="flex flex-col justify-between rounded-2xl bg-[#fafbfd] p-7 border border-slate-200/70"
            >
              <blockquote className="text-sm leading-relaxed text-slate-700">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-medium text-white">
                  {item.initials}
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-900">{item.name}</div>
                  <div className="text-xs text-slate-500">{item.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials

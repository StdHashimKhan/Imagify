import React from 'react'
import { sampleImages } from '../assets/assets'

const ImageShowcase = () => {
  return (
    <section id="showcase" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Image showcase
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Explore diverse styles—from editorial photography to atmospheric landscapes and portraits.
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sampleImages.map((item) => (
          <figure key={item.id} className="group overflow-hidden rounded-2xl bg-white border border-slate-200/70">
            <div className="aspect-square overflow-hidden bg-slate-100">
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <figcaption className="px-4 py-3.5 text-xs leading-relaxed text-slate-600">
              <span className="font-medium text-slate-900">Prompt: </span>
              {item.prompt}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

export default ImageShowcase

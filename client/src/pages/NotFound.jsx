import React from 'react'
import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
        404
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
        The page you requested does not exist. Return to the home page or explore our credit packages.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/"
          className="rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          Go to Home
        </Link>
        <Link
          to="/buy"
          className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          Pricing
        </Link>
      </div>
    </main>
  )
}

export default NotFound

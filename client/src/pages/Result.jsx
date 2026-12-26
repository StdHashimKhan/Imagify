import React from 'react'
import { Link } from 'react-router-dom'

const Result = () => {
  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
        Generator Workspace
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
        AI Image Generation Coming Soon
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
        The interactive prompt workspace, image preview, and download controls will be introduced in a later phase. Once connected to the backend and AI model API, you will be able to enter text prompts and generate images directly here.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/"
          className="rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          Back to Home
        </Link>
        <Link
          to="/buy"
          className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          View Credit Packages
        </Link>
      </div>
    </main>
  )
}

export default Result

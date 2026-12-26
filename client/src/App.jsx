import React from 'react'

const App = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4">
      <div className="max-w-lg w-full rounded-2xl bg-white p-8 shadow-sm border border-slate-200 text-center space-y-3">
        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 border border-blue-200">
          Phase 1 Foundation
        </span>
        <h1 className="text-3xl font-bold tracking-tight">Imagify</h1>
        <p className="text-sm text-slate-600">
          AI Text-to-Image Generator SaaS — Frontend environment is configured and running.
        </p>
      </div>
    </div>
  )
}

export default App

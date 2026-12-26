import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { sampleImages } from '../assets/assets'

const MAX_PROMPT_LENGTH = 500

const Result = () => {
  const [prompt, setPrompt] = useState('')
  const [promptError, setPromptError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [hasPreview, setHasPreview] = useState(false)
  const [submittedPrompt, setSubmittedPrompt] = useState('')
  const timerRef = useRef(null)

  const remainingChars = MAX_PROMPT_LENGTH - prompt.length
  const samplePreview = sampleImages[0]

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmed = prompt.trim()
    if (!trimmed) {
      setPromptError('Please enter a text prompt to continue.')
      toast.error('Please enter a text prompt before generating.', {
        toastId: 'empty-prompt-error',
      })
      return
    }

    setPromptError('')
    setIsGenerating(true)
    setSubmittedPrompt(trimmed)

    timerRef.current = setTimeout(() => {
      setIsGenerating(false)
      setHasPreview(true)
      toast.info('Showing sample preview. Live AI generation will be connected in Phase 8.', {
        toastId: 'phase8-preview-info',
      })
    }, 1200)
  }

  const handleDownload = () => {
    toast.info('Image download will be enabled once live AI generation is connected in Phase 8.', {
      toastId: 'download-deferred-info',
    })
  }

  const handleGenerateAnother = () => {
    setHasPreview(false)
    setSubmittedPrompt('')
    setPrompt('')
    setPromptError('')
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
          Generator Workspace
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Describe what you want to see
        </h1>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          Enter a detailed prompt below. Live AI image generation will be connected in Phase 8.
        </p>
      </div>

      {/* Image Preview Area */}
      <div className="mt-10 flex flex-col items-center">
        <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          <img
            src={samplePreview.src}
            alt={samplePreview.alt}
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              isGenerating ? 'opacity-35' : 'opacity-100'
            }`}
          />

          {isGenerating && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/75 backdrop-blur-xs"
              role="status"
              aria-live="polite"
            >
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
              <p className="text-sm font-medium text-slate-800">
                Preparing preview...
              </p>
              <p className="text-xs text-slate-500">
                Live AI generation will be connected in Phase 8
              </p>
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-xs text-slate-500">
          {hasPreview
            ? 'Sample Preview only — actual AI image generation will be connected in Phase 8.'
            : 'Temporary sample preview. Enter a prompt below to preview the generation flow.'}
        </p>

        {hasPreview && submittedPrompt && (
          <p className="mt-2 max-w-md text-center text-xs text-slate-600">
            <span className="font-medium text-slate-900">Your prompt: </span>
            {submittedPrompt}
          </p>
        )}
      </div>

      {/* Prompt Input or Post-Preview Actions */}
      {!hasPreview ? (
        <form onSubmit={handleSubmit} noValidate className="mt-10">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <label htmlFor="prompt-input" className="sr-only">
              Image prompt
            </label>
            <textarea
              id="prompt-input"
              rows={3}
              maxLength={MAX_PROMPT_LENGTH}
              value={prompt}
              disabled={isGenerating}
              onChange={(e) => {
                setPrompt(e.target.value)
                if (promptError) setPromptError('')
              }}
              placeholder="e.g., A sunlit architectural studio with warm oak furniture and soft morning shadows..."
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none disabled:opacity-60 sm:text-base"
            />

            <div className="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center justify-between gap-4 text-xs">
                <span
                  className={
                    remainingChars <= 40 ? 'font-medium text-amber-600' : 'text-slate-500'
                  }
                >
                  {remainingChars} characters remaining
                </span>
                {promptError && <span className="text-red-600">{promptError}</span>}
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-slate-900 px-7 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isGenerating ? 'Generating...' : 'Generate Image'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleGenerateAnother}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-7 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            Generate Another
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="cursor-pointer rounded-full bg-slate-900 px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Download Image
          </button>
        </div>
      )}
    </main>
  )
}

export default Result

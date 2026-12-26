import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { api } from '../config/api'
import { AppContext } from '../context/appContext'

const MAX_PROMPT_LENGTH = 500

const Result = () => {
  const navigate = useNavigate()
  const { user, setShowLogin, updateCredits } = useContext(AppContext)

  const [prompt, setPrompt] = useState('')
  const [promptError, setPromptError] = useState('')
  const [apiError, setApiError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImage, setGeneratedImage] = useState('')
  const [submittedPrompt, setSubmittedPrompt] = useState('')

  const remainingChars = MAX_PROMPT_LENGTH - prompt.length
  const hasZeroCredits = Boolean(user && user.credits <= 0)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isGenerating) return

    if (!user) {
      toast.info('Please log in to generate images.', {
        toastId: 'auth-required-generate',
      })
      setShowLogin(true)
      return
    }

    if (user.credits <= 0) {
      toast.info('You have 0 credits remaining. Please purchase credits to continue.', {
        toastId: 'zero-credits-generate',
      })
      navigate('/buy')
      return
    }

    const trimmed = prompt.trim()
    if (!trimmed) {
      setPromptError('Please enter a text prompt to generate an image.')
      toast.error('Please enter a text prompt before generating.', {
        toastId: 'empty-prompt-error',
      })
      return
    }

    setPromptError('')
    setApiError('')
    setIsGenerating(true)
    setSubmittedPrompt(trimmed)

    try {
      const { data } = await api.post('/api/image/generate', { prompt: trimmed })

      if (data?.success && data.image) {
        setGeneratedImage(data.image)
        if (typeof data.credits === 'number') {
          updateCredits(data.credits)
        }
        toast.success('Image generated successfully.', {
          toastId: 'image-generated-success',
        })
      } else {
        const message = data?.message || 'Unable to generate image.'
        setApiError(message)
        toast.error(message, { toastId: 'image-generate-error' })
      }
    } catch (error) {
      const status = error.response?.status
      const resData = error.response?.data
      const message =
        resData?.message || 'Unable to generate image. Please try again.'

      if (typeof resData?.credits === 'number') {
        updateCredits(resData.credits)
      }

      setApiError(message)
      toast.error(message, { toastId: 'image-generate-error' })

      if (status === 401) {
        setShowLogin(true)
      } else if (status === 402) {
        navigate('/buy')
      }
    } finally {
      setIsGenerating(false)
    }
  }

  const getFileExtension = (dataUrl) => {
    const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,/.exec(dataUrl)
    const subtype = match?.[1]?.toLowerCase()
    if (subtype === 'jpeg') return 'jpg'
    return subtype || 'png'
  }

  const handleDownload = () => {
    if (!generatedImage) return

    const link = document.createElement('a')
    link.href = generatedImage
    link.download = `imagify-${Date.now()}.${getFileExtension(generatedImage)}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleGenerateAnother = () => {
    setGeneratedImage('')
    setSubmittedPrompt('')
    setPrompt('')
    setPromptError('')
    setApiError('')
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
          {user ? (
            <>
              Remaining balance:{' '}
              <span className="font-medium text-slate-900">
                {user.credits} {user.credits === 1 ? 'credit' : 'credits'}
              </span>
            </>
          ) : (
            'Log in to generate high-resolution AI images with your credits.'
          )}
        </p>
      </div>

      {/* Zero-credit notice */}
      {hasZeroCredits && !generatedImage && (
        <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4 text-sm text-amber-900 sm:flex-row">
          <span>You have 0 credits remaining. Purchase a package to generate more images.</span>
          <Link
            to="/buy"
            className="shrink-0 rounded-full bg-slate-900 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800"
          >
            Buy Credits
          </Link>
        </div>
      )}

      {/* Image Preview Area */}
      {(generatedImage || isGenerating) && (
        <div className="mt-10 flex flex-col items-center">
          <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            {generatedImage ? (
              <img
                src={generatedImage}
                alt={submittedPrompt || 'AI generated artwork'}
                className={`h-full w-full object-cover transition-opacity duration-300 ${
                  isGenerating ? 'opacity-35' : 'opacity-100'
                }`}
              />
            ) : (
              <div className="h-full w-full bg-slate-50" />
            )}

            {isGenerating && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/80 backdrop-blur-xs"
                role="status"
                aria-live="polite"
              >
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
                <p className="text-sm font-medium text-slate-800">
                  Generating your image...
                </p>
                <p className="text-xs text-slate-500">
                  This usually takes a few seconds
                </p>
              </div>
            )}
          </div>

          {generatedImage && submittedPrompt && !isGenerating && (
            <p className="mt-3 max-w-md text-center text-xs text-slate-600">
              <span className="font-medium text-slate-900">Prompt: </span>
              {submittedPrompt}
            </p>
          )}
        </div>
      )}

      {/* API Error Notice */}
      {apiError && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-xs text-red-700">
          {apiError}
        </div>
      )}

      {/* Prompt Input or Post-Generation Actions */}
      {!generatedImage ? (
        <form onSubmit={handleSubmit} noValidate className="mt-10">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-colors focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15">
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
                if (apiError) setApiError('')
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

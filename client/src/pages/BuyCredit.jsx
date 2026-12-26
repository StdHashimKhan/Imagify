import React, { useContext, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { plans } from '../assets/assets'
import { api } from '../config/api'
import { AppContext } from '../context/appContext'

const BuyCredit = () => {
  const { user, authLoading, setShowLogin, updateCredits } = useContext(AppContext)
  const { search } = useLocation()
  const navigate = useNavigate()

  const [processingPlan, setProcessingPlan] = useState('')
  const [verifying, setVerifying] = useState(false)
  const verifiedTrackerRef = useRef('')

  useEffect(() => {
    const params = new URLSearchParams(search)
    const cancelled = params.get('cancelled') === 'true'
    const tracker = params.get('tracker')?.trim()

    if (cancelled) {
      toast.info('Payment was cancelled. No credits were added.', {
        toastId: 'payment-cancelled',
      })
      navigate('/buy', { replace: true })
      return
    }

    if (!tracker || authLoading) return

    if (!user) {
      toast.info('Please log in to verify your payment.', {
        toastId: 'payment-verify-login',
      })
      setShowLogin(true)
      return
    }

    if (verifiedTrackerRef.current === tracker) return
    verifiedTrackerRef.current = tracker

    let ignore = false
    const confirmPayment = async () => {
      setVerifying(true)
      try {
        const { data } = await api.post('/api/payment/verify', { tracker })
        if (!ignore && data?.success) {
          if (typeof data.credits === 'number') {
            updateCredits(data.credits)
          }
          toast.success(data.message || 'Credits added to your account.', {
            toastId: `payment-verified-${tracker}`,
          })
        }
      } catch (error) {
        if (!ignore) {
          const message =
            error.response?.data?.message || 'Unable to verify payment.'
          toast.error(message, { toastId: `payment-verify-err-${tracker}` })
        }
      } finally {
        if (!ignore) {
          setVerifying(false)
          navigate('/buy', { replace: true })
        }
      }
    }

    confirmPayment()
    return () => {
      ignore = true
    }
  }, [search, user, authLoading, navigate, setShowLogin, updateCredits])

  const handlePurchaseClick = async (planId) => {
    if (!user) {
      setShowLogin(true)
      return
    }

    setProcessingPlan(planId)
    try {
      const { data } = await api.post('/api/payment/create-session', { planId })
      if (data?.success && data.checkoutUrl) {
        window.location.href = data.checkoutUrl
      } else {
        toast.error(data?.message || 'Unable to start checkout.', {
          toastId: 'checkout-start-error',
        })
        setProcessingPlan('')
      }
    } catch (error) {
      const message =
        error.response?.data?.message || 'Unable to start Safepay checkout.'
      toast.error(message, { toastId: 'checkout-start-error' })
      setProcessingPlan('')
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
          Credit Packages
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Choose a credit package
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          Imagify uses pay-as-you-go credits with no recurring subscription. Each image generation uses 1 credit, and purchased credits stay in your account until you use them.
        </p>
      </div>

      {verifying && (
        <div
          className="mx-auto mt-8 max-w-md rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-3 text-center text-sm text-blue-800"
          role="status"
          aria-live="polite"
        >
          Verifying your payment with Safepay...
        </div>
      )}

      <div className="mt-14 grid gap-8 md:grid-cols-3 md:items-stretch">
        {plans.map((plan) => {
          const isProcessing = processingPlan === plan.id
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl p-8 transition-shadow ${
                plan.featured
                  ? 'bg-slate-900 text-white shadow-lg ring-1 ring-slate-900'
                  : 'bg-white text-slate-900 border border-slate-200/80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-medium">{plan.id}</h2>
                  {plan.featured && (
                    <span className="rounded-full bg-blue-600 px-3 py-0.5 text-xs font-medium text-white">
                      Most Popular
                    </span>
                  )}
                </div>

                <p
                  className={`mt-2 text-sm ${
                    plan.featured ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {plan.desc}
                </p>

                <div className="mt-7 flex items-baseline gap-1.5">
                  <span className="text-4xl font-semibold tracking-tight">
                    ${plan.price}
                  </span>
                  <span
                    className={`text-sm ${
                      plan.featured ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    / {plan.credits.toLocaleString()} credits
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={Boolean(processingPlan) || verifying}
                onClick={() => handlePurchaseClick(plan.id)}
                className={`mt-8 w-full cursor-pointer rounded-full px-6 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  plan.featured
                    ? 'bg-white text-slate-900 hover:bg-slate-100'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {isProcessing ? 'Redirecting to Safepay...' : `Purchase ${plan.id}`}
              </button>
            </div>
          )
        })}
      </div>
    </main>
  )
}

export default BuyCredit

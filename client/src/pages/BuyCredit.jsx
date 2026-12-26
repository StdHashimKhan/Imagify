import React, { useContext } from 'react'
import { toast } from 'react-toastify'
import { plans } from '../assets/assets'
import { AppContext } from '../context/appContext'

const BuyCredit = () => {
  const { user, setShowLogin } = useContext(AppContext)

  const handlePurchaseClick = (planId) => {
    if (!user) {
      setShowLogin(true)
      return
    }
    toast.info(
      `Payment gateway integration for the ${planId} package will be connected in Phase 9.`,
      { toastId: `payment-phase9-${planId}` }
    )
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

      <div className="mt-14 grid gap-8 md:grid-cols-3 md:items-stretch">
        {plans.map((plan) => (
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
              onClick={() => handlePurchaseClick(plan.id)}
              className={`mt-8 w-full cursor-pointer rounded-full px-6 py-3 text-sm font-medium transition-colors ${
                plan.featured
                  ? 'bg-white text-slate-900 hover:bg-slate-100'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              Purchase {plan.id}
            </button>
          </div>
        ))}
      </div>
    </main>
  )
}

export default BuyCredit

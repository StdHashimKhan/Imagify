import React from 'react'

const currentYear = new Date().getFullYear()

const Footer = ({ onComingSoon }) => {
  return (
    <footer className="border-t border-slate-200/80 bg-[#fafbfd]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <a href="#home" className="flex items-center gap-2 text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
            </svg>
          </span>
          <span className="text-lg font-semibold tracking-tight">imagify</span>
        </a>

        <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500" aria-label="Footer">
          <a href="#home" className="transition-colors hover:text-slate-900">
            Home
          </a>
          <a href="#features" className="transition-colors hover:text-slate-900">
            Features
          </a>
          <a href="#about" className="transition-colors hover:text-slate-900">
            About
          </a>
          <button
            type="button"
            onClick={() => onComingSoon('Pricing & credit packages (Phase 3)')}
            className="cursor-pointer transition-colors hover:text-slate-900"
          >
            Pricing
          </button>
        </nav>

        <p className="text-center text-xs text-slate-500">
          &copy; {currentYear} Imagify. Academic Project by Hashim Khan (BSE231031).
        </p>
      </div>
    </footer>
  )
}

export default Footer

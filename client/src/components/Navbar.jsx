import React, { useState } from 'react'

const Navbar = ({ onComingSoon }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLinkClick = () => {
    setMobileMenuOpen(false)
  }

  const handlePlaceholderAction = (featureLabel) => {
    setMobileMenuOpen(false)
    onComingSoon(featureLabel)
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fafbfd]/90 backdrop-blur-md border-b border-slate-200/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#home" className="flex items-center gap-2.5 text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <svg
              className="h-4.5 w-4.5"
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
          <span className="text-xl font-semibold tracking-tight">imagify</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          <a
            href="#home"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Home
          </a>
          <a
            href="#features"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Features
          </a>
          <a
            href="#about"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            About
          </a>
          <button
            type="button"
            onClick={() => handlePlaceholderAction('Pricing & credit packages (Phase 3)')}
            className="cursor-pointer text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Pricing
          </button>
        </nav>

        {/* Desktop Login */}
        <div className="hidden items-center md:flex">
          <button
            type="button"
            onClick={() => handlePlaceholderAction('User login & signup (Phase 4)')}
            className="cursor-pointer rounded-full bg-slate-900 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Login
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200/80 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-3" aria-label="Mobile">
            <a
              href="#home"
              onClick={handleLinkClick}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Home
            </a>
            <a
              href="#features"
              onClick={handleLinkClick}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Features
            </a>
            <a
              href="#about"
              onClick={handleLinkClick}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              About
            </a>
            <button
              type="button"
              onClick={() => handlePlaceholderAction('Pricing & credit packages (Phase 3)')}
              className="cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Pricing
            </button>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handlePlaceholderAction('User login & signup (Phase 4)')}
                className="w-full cursor-pointer rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              >
                Login
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navbar

import React, { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import LoginModal from './components/LoginModal'
import Home from './pages/Home'
import BuyCredit from './pages/BuyCredit'
import Result from './pages/Result'
import NotFound from './pages/NotFound'

const App = () => {
  const { pathname } = useLocation()
  const [showLogin, setShowLogin] = useState(false)

  useEffect(() => {
    if (pathname !== '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [pathname])

  return (
    <div className="min-h-screen flex flex-col bg-[#fafbfd] text-slate-900">
      <Navbar onLoginClick={() => setShowLogin(true)} />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/buy"
            element={<BuyCredit onLoginClick={() => setShowLogin(true)} />}
          />
          <Route path="/result" element={<Result />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
      <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar />
    </div>
  )
}

export default App

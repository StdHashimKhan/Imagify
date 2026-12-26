import React, { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import BuyCredit from './pages/BuyCredit'
import Result from './pages/Result'
import NotFound from './pages/NotFound'

const App = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname !== '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [pathname])

  const handleComingSoon = (message) => {
    toast.info(message, {
      toastId: message,
    })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fafbfd] text-slate-900">
      <Navbar onComingSoon={handleComingSoon} />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/buy" element={<BuyCredit onComingSoon={handleComingSoon} />} />
          <Route path="/result" element={<Result />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
      <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar />
    </div>
  )
}

export default App

import React from 'react'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Footer from './components/Footer'

const App = () => {
  const handleComingSoon = (featureName) => {
    toast.info(`${featureName} is planned for a later phase.`, {
      toastId: featureName,
    })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fafbfd] text-slate-900">
      <Navbar onComingSoon={handleComingSoon} />
      <div className="flex-1">
        <Home onComingSoon={handleComingSoon} />
      </div>
      <Footer onComingSoon={handleComingSoon} />
      <ToastContainer position="bottom-right" autoClose={2800} hideProgressBar />
    </div>
  )
}

export default App

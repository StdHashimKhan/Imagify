import React, { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Hero from '../components/Hero'
import ImageShowcase from '../components/ImageShowcase'
import HowItWorks from '../components/HowItWorks'
import AboutSection from '../components/AboutSection'
import Testimonials from '../components/Testimonials'
import FinalCTA from '../components/FinalCTA'

const Home = () => {
  const navigate = useNavigate()
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [hash])

  const handleGenerateClick = () => {
    navigate('/result')
  }

  return (
    <main>
      <Hero onGenerateClick={handleGenerateClick} />
      <ImageShowcase />
      <HowItWorks />
      <AboutSection />
      <Testimonials />
      <FinalCTA onGenerateClick={handleGenerateClick} />
    </main>
  )
}

export default Home

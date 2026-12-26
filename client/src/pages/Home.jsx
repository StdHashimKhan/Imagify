import React from 'react'
import Hero from '../components/Hero'
import ImageShowcase from '../components/ImageShowcase'
import HowItWorks from '../components/HowItWorks'
import AboutSection from '../components/AboutSection'
import Testimonials from '../components/Testimonials'
import FinalCTA from '../components/FinalCTA'

const Home = ({ onComingSoon }) => {
  const handleGenerateClick = () => {
    onComingSoon('Image generation workspace (Phase 5)')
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

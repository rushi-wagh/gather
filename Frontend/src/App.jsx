import { useState } from 'react'
import ClosingSection from './components/ClosingSection.jsx'
import EventSearchForm from './components/EventSearchForm.jsx'
import HeroSection from './components/HeroSection.jsx'
import HowItWorksSection from './components/HowItWorksSection.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import AuthDialog from './features/auth/components/AuthDialog.jsx'
import EventsSection from './features/events/components/EventsSection.jsx'
import { useUpcomingEvents } from './features/events/hooks/useUpcomingEvents.js'

const App = () => {
  const [filters, setFilters] = useState({})
  const [selectedCategory, setSelectedCategory] = useState('All events')
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [user, setUser] = useState(null)
  const { categories, error, events, isLoading, retry } = useUpcomingEvents(filters)

  const handleSearch = ({ date, query }) => {
    setFilters((current) => ({ ...current, date, query }))
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category || 'All events')
    setFilters((current) => ({ ...current, category }))
  }

  return (
    <div className="min-h-[100dvh] overflow-hidden bg-cream text-ink">
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader onOpenAuth={() => setIsAuthOpen(true)} user={user} />

      <main id="main">
        <HeroSection featuredEvent={events[0]} />
        <EventSearchForm onSearch={handleSearch} />
        <EventsSection
          categories={categories}
          error={error}
          events={events}
          isLoading={isLoading}
          onCategoryChange={handleCategoryChange}
          onRetry={retry}
          selectedCategory={selectedCategory}
        />
        <HowItWorksSection />
        <ClosingSection />
      </main>

      <SiteFooter />
      <AuthDialog
        isOpen={isAuthOpen}
        onAuthenticated={setUser}
        onClose={() => setIsAuthOpen(false)}
      />
    </div>
  )
}

export default App

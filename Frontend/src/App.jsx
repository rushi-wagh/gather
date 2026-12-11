import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ClosingSection from './components/ClosingSection.jsx'
import EventSearchForm from './components/EventSearchForm.jsx'
import HeroSection from './components/HeroSection.jsx'
import HowItWorksSection from './components/HowItWorksSection.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import AuthDialog from './features/auth/components/AuthDialog.jsx'
import BookingDialog from './features/bookings/components/BookingDialog.jsx'
import MyBookingsPage from './features/bookings/components/MyBookingsPage.jsx'
import EventsSection from './features/events/components/EventsSection.jsx'
import { useUpcomingEvents } from './features/events/hooks/useUpcomingEvents.js'

const HomePage = ({ onBook, refreshEventsKey }) => {
  const [filters, setFilters] = useState({})
  const [selectedCategory, setSelectedCategory] = useState('All events')
  const { categories, error, events, isLoading, retry } = useUpcomingEvents(filters)

  useEffect(() => {
    if (refreshEventsKey > 0) {
      retry()
    }
  }, [refreshEventsKey, retry])

  const handleSearch = ({ date, query }) => {
    setFilters((current) => ({ ...current, date, query }))
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category || 'All events')
    setFilters((current) => ({ ...current, category }))
  }

  return (
    <main id="main">
      <HeroSection featuredEvent={events[0]} />
      <EventSearchForm onSearch={handleSearch} />
      <EventsSection
        categories={categories}
        error={error}
        events={events}
        isLoading={isLoading}
        onBook={onBook}
        onCategoryChange={handleCategoryChange}
        onRetry={retry}
        selectedCategory={selectedCategory}
      />
      <HowItWorksSection />
      <ClosingSection />
    </main>
  )
}

const App = () => {
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [refreshEventsKey, setRefreshEventsKey] = useState(0)
  const [user, setUser] = useState(null)

  const handleBook = (event) => {
    if (!user) {
      setIsAuthOpen(true)
      return
    }

    setSelectedEvent(event)
    setIsBookingOpen(true)
  }

  return (
    <div className="min-h-[100dvh] overflow-hidden bg-cream text-ink">
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader onOpenAuth={() => setIsAuthOpen(true)} user={user} />
      <Routes>
        <Route
          element={(
            <HomePage
              onBook={handleBook}
              refreshEventsKey={refreshEventsKey}
            />
          )}
          path="/"
        />
        <Route
          element={(
            <MyBookingsPage
              onOpenAuth={() => setIsAuthOpen(true)}
              user={user}
            />
          )}
          path="/bookings"
        />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
      <SiteFooter />
      <AuthDialog
        isOpen={isAuthOpen}
        onAuthenticated={setUser}
        onClose={() => setIsAuthOpen(false)}
      />
      {isBookingOpen && selectedEvent && (
        <BookingDialog
          event={selectedEvent}
          isOpen
          onBooked={() => setRefreshEventsKey((key) => key + 1)}
          onClose={() => setIsBookingOpen(false)}
        />
      )}
    </div>
  )
}

export default App

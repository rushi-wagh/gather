import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import ClosingSection from './components/ClosingSection.jsx'
import EventSearchForm from './components/EventSearchForm.jsx'
import HeroSection from './components/HeroSection.jsx'
import HowItWorksSection from './components/HowItWorksSection.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import AuthDialog from './features/auth/components/AuthDialog.jsx'
import BookingDialog from './features/bookings/components/BookingDialog.jsx'
import MyBookingsPage from './features/bookings/components/MyBookingsPage.jsx'
import AdminEventsPage from './features/admin/components/AdminEventsPage.jsx'
import { useAuthSession } from './features/auth/hooks/useAuthSession.js'
import EventsSection from './features/events/components/EventsSection.jsx'
import { useUpcomingEvents } from './features/events/hooks/useUpcomingEvents.js'

const HomePage = ({ onBook, refreshEventsKey }) => {
  const [filters, setFilters] = useState({})
  const [searchFormKey, setSearchFormKey] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('All events')
  const { categories, error, events, isLoading, retry } = useUpcomingEvents(filters)
  const hasActiveFilters = Boolean(filters.category || filters.date || filters.query?.trim())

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

  const clearFilters = () => {
    setFilters({})
    setSelectedCategory('All events')
    setSearchFormKey((key) => key + 1)
  }

  return (
    <main id="main">
      <HeroSection featuredEvent={events[0]} />
      <EventSearchForm
        isSearching={isLoading && hasActiveFilters}
        key={searchFormKey}
        onSearch={handleSearch}
      />
      <EventsSection
        categories={categories}
        error={error}
        events={events}
        hasActiveFilters={hasActiveFilters}
        isLoading={isLoading}
        onBook={onBook}
        onCategoryChange={handleCategoryChange}
        onClearFilters={clearFilters}
        onRetry={retry}
        selectedCategory={selectedCategory}
      />
      <HowItWorksSection />
      <ClosingSection />
    </main>
  )
}

const AdminRouteContent = ({ isLoading, onOpenAuth, user }) => {
  if (isLoading) {
    return (
      <main className="mx-auto min-h-[65vh] max-w-[1320px] px-5 py-20 text-center sm:px-8" id="main" role="status">
        Checking admin access…
      </main>
    )
  }

  if (user?.role !== 'admin') {
    return (
      <main className="mx-auto min-h-[65vh] max-w-[1320px] px-5 py-20 text-center sm:px-8" id="main">
        <p className="section-eyebrow">GATHER ADMIN</p>
        <h1 className="section-title mt-3">Event studio</h1>
        <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-ink/65">
          {user ? 'This area is available to admin accounts only.' : 'Sign in with an admin account to manage events.'}
        </p>
        {!user && (
          <button className="button-primary mt-6" onClick={onOpenAuth} type="button">
            Sign in
          </button>
        )}
      </main>
    )
  }

  return <AdminEventsPage />
}

const App = () => {
  const navigate = useNavigate()
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [refreshEventsKey, setRefreshEventsKey] = useState(0)
  const {
    authenticate,
    error: sessionError,
    isLoggingOut,
    isLoading: isSessionLoading,
    logout,
    retry: retrySession,
    user,
  } = useAuthSession()

  const handleLogout = async () => {
    if (await logout()) {
      navigate('/', { replace: true })
    }
  }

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
      <SiteHeader
        isLoggingOut={isLoggingOut}
        isSessionLoading={isSessionLoading}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthOpen(true)}
        user={user}
      />
      {sessionError && (
        <div className="session-error" role="alert">
          <span>{sessionError}</span>
          <button onClick={retrySession} type="button">Retry</button>
        </div>
      )}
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
            isSessionLoading
              ? <main className="mx-auto min-h-[65vh] max-w-[1320px] px-5 py-20 text-center sm:px-8" id="main" role="status">Checking your sign-in…</main>
              : <MyBookingsPage onOpenAuth={() => setIsAuthOpen(true)} user={user} />
          )}
          path="/bookings"
        />
        <Route
          element={(
            <AdminRouteContent
              isLoading={isSessionLoading}
              onOpenAuth={() => setIsAuthOpen(true)}
              user={user}
            />
          )}
          path="/admin"
        />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
      <SiteFooter />
      <AuthDialog
        isOpen={isAuthOpen}
        onAuthenticated={authenticate}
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

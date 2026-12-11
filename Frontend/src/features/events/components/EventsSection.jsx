import Icon from '../../../components/Icon.jsx'
import EventCard from './EventCard.jsx'

const EventsSection = ({
  categories,
  error,
  events,
  hasActiveFilters,
  isLoading,
  onBook,
  onCategoryChange,
  onClearFilters,
  onRetry,
  selectedCategory,
}) => {
  const availableCategories = [
    ...new Set(categories.filter((category) => category !== 'All events')),
  ]

  return (
    <section
      aria-labelledby="events-title"
      className="events-section mx-auto max-w-[1320px] px-5 pb-24 pt-24 sm:px-8 sm:pb-28 sm:pt-32 lg:px-12"
      id="events"
    >
      <div className="section-heading mb-8 flex flex-col justify-between gap-6 sm:mb-10 sm:flex-row sm:items-end">
        <div>
          <p className="section-eyebrow">YOUR NEXT GREAT STORY</p>
          <h2 className="section-title mt-3" id="events-title">
            Out there, <span className="serif-accent">right now.</span>
          </h2>
          <p className="mt-3 max-w-xl text-base leading-7 text-ink/65">
            The good stuff happening nearby. Pick a plan, bring a friend,
            and leave the rest to the moment.
          </p>
        </div>
        <a className="text-link inline-flex items-center gap-2" href="#how-it-works">
          What is Gather? <Icon className="h-4 w-4" name="arrow" />
        </a>
      </div>

      <div
        aria-label="Filter events by category"
        className="category-list mb-8 flex gap-2.5 overflow-x-auto pb-2"
        role="group"
      >
        {['All events', ...availableCategories].map((category) => (
          <button
            aria-pressed={selectedCategory === category}
            className={`category-chip shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${selectedCategory === category ? 'category-chip-active' : ''}`}
            key={category}
            onClick={() => onCategoryChange(category === 'All events' ? '' : category)}
            type="button"
          >
            {category}
          </button>
        ))}
      </div>

      {error ? (
        <div
          aria-live="polite"
          className="empty-state glass-panel rounded-3xl px-6 py-12 text-center"
          role="alert"
        >
          <span className="empty-icon"><Icon className="h-6 w-6" name="search" /></span>
          <h3 className="mt-4 text-xl font-semibold">We couldn’t load the events.</h3>
          <p className="mt-2 text-sm text-ink/65">{error}</p>
          <button className="button-secondary mt-5" onClick={onRetry} type="button">
            Try again
          </button>
        </div>
      ) : isLoading ? (
        <div
          aria-label="Loading upcoming events"
          className="event-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3"
          role="status"
        >
          {[1, 2, 3].map((item) => (
            <div className="event-skeleton rounded-[1.65rem]" key={item}>
              <span className="skeleton-image" />
              <span className="skeleton-line skeleton-line-wide" />
              <span className="skeleton-line" />
            </div>
          ))}
        </div>
      ) : events.length > 0 ? (
        <>
          {hasActiveFilters && (
            <p aria-live="polite" className="mb-5 text-sm font-medium text-ink/65" role="status">
              {events.length} {events.length === 1 ? 'event' : 'events'} found
            </p>
          )}
          <div className="event-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard event={event} key={event._id} onBook={onBook} />
            ))}
          </div>
        </>
      ) : (
        <div
          aria-live="polite"
          className="empty-state glass-panel rounded-3xl px-6 py-12 text-center"
          role="status"
        >
          <span className="empty-icon"><Icon className="h-6 w-6" name="search" /></span>
          <h3 className="mt-4 text-xl font-semibold">
            {hasActiveFilters ? 'No events match those filters.' : 'No events match just yet.'}
          </h3>
          <p className="mt-2 text-sm text-ink/65">
            {hasActiveFilters
              ? 'Try another keyword or date, or clear your filters to see every upcoming event.'
              : 'Try another date or category, or check back soon for new plans.'}
          </p>
          {hasActiveFilters && (
            <button className="button-secondary mt-5" onClick={onClearFilters} type="button">
              Clear filters
            </button>
          )}
        </div>
      )}

      <div className="events-footnote mt-7 flex items-center justify-center gap-2 text-sm text-ink/60">
        <Icon className="h-4 w-4 text-coral" name="sparkle" />
        <span>More good plans are being added all the time.</span>
      </div>
    </section>
  )
}

export default EventsSection

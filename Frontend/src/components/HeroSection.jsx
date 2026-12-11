import Icon from './Icon.jsx'
import { formatEventDate, formatEventTime } from '../features/events/utils/formatEvent.js'

const HeroSection = ({ featuredEvent }) => (
  <section
    aria-labelledby="hero-title"
    className="hero-section relative mx-auto grid max-w-[1320px] items-center gap-12 px-5 pb-24 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:px-12 lg:pb-32 lg:pt-14"
    id="top"
  >
    <div className="hero-copy relative z-10">
      <div className="eyebrow mb-7 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em]">
        <span className="eyebrow-dot" />
        Make time for out there
      </div>
      <h1
        className="max-w-[680px] text-[clamp(3.35rem,7.2vw,6.6rem)] font-semibold leading-[0.94] tracking-[-0.075em]"
        id="hero-title"
      >
        Good things
        <br />
        happen <span className="serif-accent">together.</span>
      </h1>
      <p className="hero-description mt-7 max-w-[470px] text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
        A little less scrolling. A lot more being there. Find the live
        music, hidden gems, and new favorite people waiting around you.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <a className="button-primary hero-cta" href="#events">
          Find your next event <Icon className="h-[18px] w-[18px]" name="arrow" />
        </a>
        <div aria-label="Loved by event-goers everywhere" className="social-proof flex items-center gap-3">
          <div aria-hidden="true" className="avatar-stack flex">
            <span className="avatar avatar-one" />
            <span className="avatar avatar-two" />
            <span className="avatar avatar-three" />
          </div>
          <span className="text-xs leading-5 text-ink/65">
            <strong className="block text-sm text-ink">Good company, guaranteed.</strong>
            Your people are out there.
          </span>
        </div>
      </div>
      <div aria-hidden="true" className="hero-scribble">
        <svg fill="none" viewBox="0 0 166 53">
          <path d="M3 42C41 5 102 2 157 19M141 7l17 12-19 8" />
        </svg>
        <span>let&apos;s go</span>
      </div>
    </div>

    <div className="hero-art relative mx-auto w-full max-w-[650px] lg:max-w-none">
      <div aria-hidden="true" className="hero-orbit orbit-one" />
      <div aria-hidden="true" className="hero-orbit orbit-two" />
      <div className="hero-photo-shell relative">
        <img
          alt="Friends celebrating together at an outdoor live music event"
          className="hero-photo h-full w-full object-cover"
          decoding="async"
          fetchPriority="high"
          height="1000"
          src="https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1500&q=90"
          width="1200"
        />
        <div aria-hidden="true" className="hero-photo-shade" />
        <div className="hero-photo-caption">
          <span className="caption-kicker">THE CITY IS YOURS</span>
          <span className="caption-title">Meet me<br />out there.</span>
        </div>
      </div>

      <div className="glass-panel hero-event-float">
        <div className="float-icon"><Icon className="h-5 w-5" name="ticket" /></div>
        <div className="min-w-0">
          {featuredEvent ? (
            <>
              <p className="float-kicker">UP NEXT · {formatEventDate(featuredEvent.startsAt)}</p>
              <p className="float-title">{featuredEvent.name}</p>
              <p className="float-detail">{featuredEvent.venue} <span>·</span> {formatEventTime(featuredEvent.startsAt)}</p>
            </>
          ) : (
            <>
              <p className="float-kicker">YOUR NEXT GREAT STORY</p>
              <p className="float-title">Something good is out there.</p>
              <p className="float-detail">Explore upcoming events</p>
            </>
          )}
        </div>
        <a aria-label="Explore upcoming events" className="float-arrow" href="#events">
          <Icon className="h-5 w-5" name="arrow" />
        </a>
      </div>

      <div className="glass-panel location-float">
        <span className="location-pulse"><Icon className="h-4 w-4" name="location" /></span>
        <span><strong>Find events around you</strong><small>Good things are closer than you think</small></span>
      </div>
      <span aria-hidden="true" className="hero-sparkle"><Icon className="h-7 w-7" name="sparkle" /></span>
    </div>
  </section>
)

export default HeroSection

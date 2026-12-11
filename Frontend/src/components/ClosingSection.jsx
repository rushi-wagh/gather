import Icon from './Icon.jsx'

const ClosingSection = () => (
  <section
    aria-labelledby="about-title"
    className="closing-section mx-auto max-w-[1320px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
    id="about"
  >
    <div className="closing-card relative overflow-hidden rounded-[2rem] px-7 py-12 text-center sm:px-14 sm:py-16">
      <span aria-hidden="true" className="closing-glow" />
      <p className="section-eyebrow relative">A FRIENDLY LITTLE NUDGE</p>
      <h2 className="closing-title relative mx-auto mt-4 max-w-3xl" id="about-title">
        Your next favorite memory
        <span className="serif-accent"> is still ahead.</span>
      </h2>
      <p className="relative mx-auto mt-4 max-w-lg text-base leading-7 text-ink/65">
        Find a reason to get out, get together, and make an ordinary day
        feel like one you will remember.
      </p>
      <a className="button-primary relative mt-7" href="#events">
        Explore what’s on <Icon className="h-4 w-4" name="arrow" />
      </a>
    </div>
  </section>
)

export default ClosingSection

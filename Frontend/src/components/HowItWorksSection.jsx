import Icon from './Icon.jsx'

const steps = [
  {
    title: 'Find your kind of fun',
    description: 'Browse the local gems, big nights, and small moments worth leaving home for.',
    icon: 'search',
  },
  {
    title: 'Make it a date',
    description: 'Pick a time, grab your spot, and send the “you in?” text to your favorite people.',
    icon: 'ticket',
  },
  {
    title: 'Be right there',
    description: 'Show up, look around, and let the best part happen somewhere beyond your screen.',
    icon: 'sparkle',
  },
]

const HowItWorksSection = () => (
  <section aria-labelledby="how-title" className="how-section px-5 py-20 sm:px-8 sm:py-24" id="how-it-works">
    <div className="mx-auto max-w-[1320px] lg:px-12">
      <div className="how-heading mx-auto max-w-2xl text-center">
        <p className="section-eyebrow">NO BIG PLAN REQUIRED</p>
        <h2 className="section-title mt-3" id="how-title">
          Three little steps.<br /><span className="serif-accent">One really good day.</span>
        </h2>
      </div>
      <div className="steps-grid mt-12 grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <article className="glass-panel step-card" key={step.title}>
            <span className="step-number">0{index + 1}</span>
            <span aria-hidden="true" className="step-icon"><Icon className="h-6 w-6" name={step.icon} /></span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
)

export default HowItWorksSection

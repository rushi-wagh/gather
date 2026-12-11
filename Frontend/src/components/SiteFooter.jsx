import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

const currentYear = new Date().getFullYear()

const SiteFooter = () => (
  <footer className="site-footer px-5 py-8 sm:px-8 lg:px-12">
    <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-4 sm:flex-row">
      <Link aria-label="Gather home" className="brand-mark footer-brand" to="/#top">
        <span className="brand-symbol"><Icon className="h-4 w-4" name="sparkle" /></span>
        <span>gather<span className="brand-period">.</span></span>
      </Link>
      <p className="text-sm text-ink/55">A little more life, together. © {currentYear} Gather</p>
      <Link className="footer-link" to="/#top">Back to top ↑</Link>
    </div>
  </footer>
)

export default SiteFooter

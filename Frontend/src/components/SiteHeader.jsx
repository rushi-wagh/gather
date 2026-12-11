import { useState } from 'react'
import Icon from './Icon.jsx'

const SiteHeader = ({ onOpenAuth, user }) => {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header sticky top-0 z-30">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12"
      >
        <a aria-label="Gather home" className="brand-mark" href="#top">
          <span className="brand-symbol"><Icon className="h-4 w-4" name="sparkle" /></span>
          <span>gather<span className="brand-period">.</span></span>
        </a>

        <div className="hidden items-center gap-9 md:flex">
          <a className="nav-link" href="#events">Explore events</a>
          <a className="nav-link" href="#how-it-works">How it works</a>
          <a className="nav-link" href="#about">Our story</a>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <span className="signed-in-label">Hi, {user.name}</span>
          ) : (
            <button className="sign-in-link" onClick={onOpenAuth} type="button">Sign in</button>
          )}
          <a className="button-primary nav-cta" href="#events">
            Find your thing <Icon className="h-4 w-4" name="arrow" />
          </a>
        </div>

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="mobile-menu-button glass-panel inline-flex h-11 w-11 items-center justify-center rounded-full md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <span className="menu-lines" data-open={menuOpen} />
        </button>
      </nav>
      {menuOpen && (
        <div className="mobile-menu glass-panel md:hidden">
          <a href="#events" onClick={closeMenu}>Explore events</a>
          <a href="#how-it-works" onClick={closeMenu}>How it works</a>
          <a href="#about" onClick={closeMenu}>Our story</a>
          {!user && (
            <button className="mobile-auth-link" onClick={() => { closeMenu(); onOpenAuth() }} type="button">
              Sign in or create an account
            </button>
          )}
        </div>
      )}
    </header>
  )
}

export default SiteHeader

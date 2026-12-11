import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

const SiteHeader = ({ isLoggingOut, isSessionLoading, onLogout, onOpenAuth, user }) => {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)
  const handleLogout = async () => {
    closeMenu()
    await onLogout()
  }

  return (
    <header className="site-header sticky top-0 z-30">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12"
      >
        <Link aria-label="Gather home" className="brand-mark" to="/#top">
          <span className="brand-symbol"><Icon className="h-4 w-4" name="sparkle" /></span>
          <span>gather<span className="brand-period">.</span></span>
        </Link>

        <div className="hidden items-center gap-4 lg:flex lg:gap-9">
          <Link className="nav-link" to="/#events">Explore events</Link>
          <Link className="nav-link" to="/#how-it-works">How it works</Link>
          <Link className="nav-link" to="/#about">Our story</Link>
          <Link className="nav-link" to="/bookings">My bookings</Link>
          {user?.role === 'admin' && <Link className="nav-link" to="/admin">Event studio</Link>}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <span className="signed-in-label">Hi, {user.name}</span>
              <button className="sign-in-link" disabled={isLoggingOut} onClick={handleLogout} type="button">
                {isLoggingOut ? 'Signing out…' : 'Sign out'}
              </button>
            </>
          ) : isSessionLoading ? (
            <span className="signed-in-label">Checking sign-in…</span>
          ) : (
            <button className="sign-in-link" onClick={onOpenAuth} type="button">Sign in</button>
          )}
          <Link className="button-primary nav-cta" to="/#events">
            Find your thing <Icon className="h-4 w-4" name="arrow" />
          </Link>
        </div>

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="mobile-menu-button glass-panel inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <span className="menu-lines" data-open={menuOpen} />
        </button>
      </nav>
      {menuOpen && (
        <div className="mobile-menu glass-panel lg:hidden">
          <Link to="/#events" onClick={closeMenu}>Explore events</Link>
          <Link to="/#how-it-works" onClick={closeMenu}>How it works</Link>
          <Link to="/#about" onClick={closeMenu}>Our story</Link>
          <Link to="/bookings" onClick={closeMenu}>My bookings</Link>
          {user?.role === 'admin' && <Link to="/admin" onClick={closeMenu}>Event studio</Link>}
          {!user && !isSessionLoading && (
            <button className="mobile-auth-link" onClick={() => { closeMenu(); onOpenAuth() }} type="button">
              Sign in or create an account
            </button>
          )}
          {user && (
            <button className="mobile-auth-link" disabled={isLoggingOut} onClick={handleLogout} type="button">
              {isLoggingOut ? 'Signing out…' : 'Sign out'}
            </button>
          )}
        </div>
      )}
    </header>
  )
}

export default SiteHeader

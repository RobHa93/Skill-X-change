import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut, User, LayoutDashboard, Shield } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import LogoGross from '../../assets/img/SkillXchange_Logo_gross.png'
import { isAdminUser } from '../../utils/helpers'
import { scrollToPageTop } from '../../utils/scroll'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  // Auf der Startseite selbst ändert der Link die Adresse nicht – dann nach oben scrollen
  function handleLogoClick() {
    setMenuOpen(false)
    if (pathname === '/') scrollToPageTop()
  }

  function handleLogout() {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-primary-700' : 'text-gray-600 hover:text-ink'}`

  return (
    <>
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-primary-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
    >
      Zum Inhalt springen
    </a>
    <header className="sticky top-0 z-50 bg-paper/80 backdrop-blur-md border-b border-primary-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[4.5rem]">
          {/* Logo */}
          <Link to="/" onClick={handleLogoClick} className="flex items-center shrink-0">
            <img
              src={LogoGross}
              alt="skillXchange – Startseite"
              className="h-8 sm:h-9 lg:h-10 w-auto max-w-[62vw] object-contain"
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <NavLink to="/listings" className={navLinkClass}>Inserate</NavLink>
            {user ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
                {isAdminUser(user) && (
                  <NavLink to="/admin" className={navLinkClass}>
                    <span className="flex items-center gap-1">
                      <Shield className="h-4 w-4" />Admin
                    </span>
                  </NavLink>
                )}
                <div className="flex items-center gap-2 ml-2">
                  <span className="text-sm text-gray-600">{user.firstName}</span>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-red-700 py-1.5 px-3 flex items-center gap-1.5"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                <Link to="/login" className="btn-secondary text-sm py-1.5 px-4">Einloggen</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5 px-4">Registrieren</Link>
              </div>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Menü öffnen"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-primary-100 bg-white">
          <div className="px-4 py-3 space-y-1">
            <Link to="/listings" className="block py-2.5 text-sm font-medium text-gray-700 hover:text-primary-600" onClick={() => setMenuOpen(false)}>
              Inserate
            </Link>
            {user ? (
              <>
                <Link to="/dashboard" className="flex items-center gap-2 py-2.5 text-sm font-medium text-gray-700 hover:text-primary-600" onClick={() => setMenuOpen(false)}>
                  <LayoutDashboard className="h-4 w-4" />Dashboard
                </Link>
                {isAdminUser(user) && (
                  <Link to="/admin" className="flex items-center gap-2 py-2.5 text-sm font-medium text-gray-700 hover:text-primary-600" onClick={() => setMenuOpen(false)}>
                    <Shield className="h-4 w-4" />Admin
                  </Link>
                )}
                <Link to="/dashboard/profile" className="flex items-center gap-2 py-2.5 text-sm font-medium text-gray-700 hover:text-primary-600" onClick={() => setMenuOpen(false)}>
                  <User className="h-4 w-4" />{user.firstName} {user.lastName}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full py-2.5 text-sm font-medium text-red-600 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" />Logout
                </button>
              </>
            ) : (
              <div className="pt-2 flex flex-col gap-2">
                <Link to="/login" className="btn-secondary w-full justify-center" onClick={() => setMenuOpen(false)}>Einloggen</Link>
                <Link to="/register" className="btn-primary w-full justify-center" onClick={() => setMenuOpen(false)}>Registrieren</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
    </>
  )
}

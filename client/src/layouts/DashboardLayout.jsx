import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, ListPlus, List, User, LogOut, BriefcaseBusiness } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/layout/Navbar'

const links = [
  { to: '/dashboard', label: 'Übersicht', icon: LayoutDashboard, end: true },
  { to: '/dashboard/listings', label: 'Meine Inserate', icon: List, end: true },
  { to: '/dashboard/listings/new', label: 'Neues Inserat', icon: ListPlus },
  { to: '/dashboard/profile', label: 'Profil', icon: User },
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
      isActive ? 'bg-primary-50 text-primary-800' : 'text-gray-700 hover:bg-primary-50/60 hover:text-ink'
    }`

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Mobile: horizontale Navigation */}
          <nav aria-label="Dashboard" className="lg:hidden -mx-4 px-4 overflow-x-auto no-scrollbar">
            <div className="flex gap-1 w-max rounded-xl bg-white ring-1 ring-primary-100 p-1">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={linkClass}>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </div>
          </nav>

          {/* Desktop: Seitenleiste */}
          <aside className="hidden lg:block w-60 shrink-0">
            <div className="sticky top-24 rounded-2xl bg-white ring-1 ring-primary-100 p-4">
              <div className="pb-4 mb-3 border-b border-primary-100">
                <div className="h-10 w-10 rounded-full bg-primary-100 text-primary-700 font-semibold text-sm flex items-center justify-center mb-2" aria-hidden="true">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
                <p className="font-medium text-ink text-sm truncate">{user?.displayName}</p>
                <p className="text-xs text-gray-600 truncate">{user?.email}</p>
                {user?.userType === 'business' && (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-sky-800">
                    <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
                    {user.businessName || 'Gewerbe'}
                  </p>
                )}
              </div>
              <nav aria-label="Dashboard" className="space-y-1">
                {links.map(({ to, label, icon: Icon, end }) => (
                  <NavLink key={to} to={to} end={end} className={linkClass}>
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {label}
                  </NavLink>
                ))}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Logout
                </button>
              </nav>
            </div>
          </aside>

          <main id="main" tabIndex={-1} className="flex-1 min-w-0 focus:outline-none">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

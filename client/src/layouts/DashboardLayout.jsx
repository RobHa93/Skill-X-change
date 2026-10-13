import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, ListPlus, List, User, LogOut } from 'lucide-react'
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

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className="w-full lg:w-60 flex-shrink-0">
            <div className="card p-4">
              {/* User info */}
              <div className="pb-4 border-b border-gray-100 mb-4">
                <div className="h-10 w-10 rounded-full bg-primary-100 text-primary-700 font-bold text-sm flex items-center justify-center mb-2">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
                <p className="font-medium text-gray-900 text-sm truncate">{user?.displayName}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                {user?.userType === 'business' && (
                  <span className="badge badge-business mt-1">Gewerblich</span>
                )}
              </div>

              {/* Nav */}
              <nav className="space-y-1">
                {links.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    {label}
                  </NavLink>
                ))}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors"
                >
                  <LogOut className="h-4 w-4 flex-shrink-0" />
                  Logout
                </button>
              </nav>
            </div>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

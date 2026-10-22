import { Link, NavLink, Outlet } from 'react-router-dom'
import { ShieldCheck, Users, List, ArrowLeft } from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const adminLinks = [
  { to: '/admin/users', label: 'Benutzer', icon: Users },
  { to: '/admin/listings', label: 'Inserate', icon: List },
]

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="p-2 rounded-xl bg-primary-100 text-primary-700" aria-hidden="true">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl text-ink leading-tight">Admin-Bereich</h1>
            <p className="text-sm text-gray-600">Benutzer und Inserate verwalten</p>
          </div>
          <Link to="/dashboard" className="ml-auto btn-secondary text-sm py-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Zum Dashboard
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <nav aria-label="Admin" className="lg:w-48 shrink-0 overflow-x-auto no-scrollbar">
            <div className="flex lg:flex-col gap-1 rounded-xl bg-white ring-1 ring-primary-100 p-1 lg:p-2 w-max lg:w-auto">
              {adminLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      isActive ? 'bg-primary-50 text-primary-800' : 'text-gray-700 hover:bg-primary-50/60 hover:text-ink'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />{label}
                </NavLink>
              ))}
            </div>
          </nav>

          <main id="main" tabIndex={-1} className="flex-1 min-w-0 focus:outline-none">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

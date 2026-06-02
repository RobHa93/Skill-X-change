import { Link, NavLink, Outlet } from 'react-router-dom'
import { Shield, Users, List, ArrowLeft } from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const adminLinks = [
  { to: '/admin/users', label: 'Benutzer', icon: Users },
  { to: '/admin/listings', label: 'Inserate', icon: List },
]

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-red-100 rounded-lg">
            <Shield className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Admin-Bereich</h1>
            <p className="text-sm text-gray-500">Plattformverwaltung</p>
          </div>
          <Link to="/dashboard" className="ml-auto btn-secondary gap-2 text-sm">
            <ArrowLeft className="h-4 w-4" />Zum Dashboard
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className="w-full lg:w-48 flex-shrink-0">
            <div className="card p-3">
              <nav className="space-y-1">
                {adminLinks.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive ? 'bg-red-50 text-red-700' : 'text-gray-600 hover:bg-gray-100'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />{label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

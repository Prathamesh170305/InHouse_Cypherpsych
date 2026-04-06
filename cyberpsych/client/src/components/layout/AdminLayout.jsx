import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Shield, LayoutDashboard, Users, Building2,
  FileBarChart, LogOut, AlertTriangle
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { path: '/admin/users', label: 'Users', icon: Users },
  { path: '/admin/departments', label: 'Departments', icon: Building2 },
  { path: '/admin/reports', label: 'Reports', icon: FileBarChart },
]

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path
    return location.pathname.startsWith(item.path)
  }

  return (
    <div className="min-h-screen bg-navy-900 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-navy-800 border-r border-navy-700 flex flex-col fixed h-full z-40">
        {/* Logo */}
        <div className="p-6 border-b border-navy-700">
          <Link to="/admin" className="flex items-center gap-2">
            <div className="p-2 bg-cyber-blue/10 rounded-lg">
              <Shield className="w-5 h-5 text-cyber-blue" />
            </div>
            <div>
              <p className="font-bold text-white">CyberPsych</p>
              <p className="text-xs text-gray-500">Admin Console</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-cyber-blue/15 text-cyber-blue border border-cyber-blue/20'
                    : 'text-gray-400 hover:text-white hover:bg-navy-700'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            )
          })}

          <div className="pt-4 mt-4 border-t border-navy-700">
            <Link
              to="/admin/users?riskLevel=critical"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-900/20 transition-colors"
            >
              <AlertTriangle size={18} />
              High Risk Users
            </Link>
          </div>
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-navy-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue font-bold">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-red-400 hover:bg-red-900/20 transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

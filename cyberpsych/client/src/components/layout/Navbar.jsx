import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Shield, LogOut, LayoutDashboard, ClipboardList, History, User } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <nav className="bg-navy-800/80 backdrop-blur-sm border-b border-navy-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-1.5 bg-cyber-blue/10 rounded-lg group-hover:bg-cyber-blue/20 transition-colors">
              <Shield className="w-6 h-6 text-cyber-blue" />
            </div>
            <span className="font-bold text-lg">
              <span className="text-white">Cyber</span>
              <span className="text-cyber-blue">Psych</span>
            </span>
          </Link>

          {/* Nav links */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {isAdmin ? (
                <>
                  <NavLink to="/admin" label="Dashboard" icon={<LayoutDashboard size={16} />} active={isActive('/admin') && location.pathname === '/admin'} />
                  <NavLink to="/admin/users" label="Users" icon={<User size={16} />} active={isActive('/admin/users')} />
                  <NavLink to="/admin/departments" label="Departments" icon={<ClipboardList size={16} />} active={isActive('/admin/departments')} />
                  <NavLink to="/admin/reports" label="Reports" icon={<ClipboardList size={16} />} active={isActive('/admin/reports')} />
                </>
              ) : (
                <>
                  <NavLink to="/assessment" label="Take Assessment" icon={<ClipboardList size={16} />} active={isActive('/assessment')} />
                  <NavLink to="/results" label="My Results" icon={<LayoutDashboard size={16} />} active={isActive('/results')} />
                  <NavLink to="/history" label="History" icon={<History size={16} />} active={isActive('/history')} />
                </>
              )}
            </div>
          )}

          {/* User menu */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden md:flex items-center gap-2 text-sm">
                  <div className="w-8 h-8 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue font-bold text-sm">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-medium leading-none">{user.name?.split(' ')[0]}</p>
                    <p className="text-gray-500 text-xs capitalize">{user.role}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-900/20 transition-colors text-sm"
                >
                  <LogOut size={15} />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-gray-400 hover:text-white transition-colors text-sm px-3 py-1.5">Login</Link>
                <Link to="/register" className="cyber-btn-primary text-sm px-4 py-2">Get Started</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

function NavLink({ to, label, icon, active }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all duration-200 ${
        active
          ? 'bg-cyber-blue/15 text-cyber-blue'
          : 'text-gray-400 hover:text-white hover:bg-navy-700'
      }`}
    >
      {icon}
      {label}
    </Link>
  )
}

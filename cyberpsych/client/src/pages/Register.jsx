import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Mail, Lock, User, Building2, Briefcase, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const DEPARTMENTS = [
  'Engineering', 'IT Security', 'IT', 'Product', 'Marketing', 'Sales',
  'HR', 'Finance', 'Operations', 'Research', 'Compliance', 'Risk Management',
  'Trading', 'Administration', 'Clinical IT', 'Other'
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    department: '', organization: '', role: 'employee'
  })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match')
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters')
    }
    setLoading(true)
    setError('')
    try {
      const { confirmPassword, ...payload } = form
      await register(payload)
      toast.success('Account created! Starting your assessment...')
      navigate('/assessment', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy-900 cyber-grid-bg flex items-center justify-center px-4 py-12">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyber-blue/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-2">
            <div className="w-14 h-14 bg-cyber-blue/10 border border-cyber-blue/20 rounded-2xl flex items-center justify-center">
              <Shield className="text-cyber-blue" size={28} />
            </div>
            <h1 className="text-2xl font-bold">
              <span className="text-white">Cyber</span>
              <span className="text-cyber-blue">Psych</span>
            </h1>
          </Link>
          <p className="text-gray-400 mt-2">Create your account to begin the assessment</p>
        </div>

        <div className="cyber-card">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-800 rounded-lg text-red-400 text-sm mb-4">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="cyber-label">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input type="text" required value={form.name} onChange={set('name')}
                    placeholder="Jane Smith" className="cyber-input pl-9 text-sm" />
                </div>
              </div>
              <div>
                <label className="cyber-label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input type="email" required value={form.email} onChange={set('email')}
                    placeholder="jane@company.com" className="cyber-input pl-9 text-sm" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="cyber-label">Organization</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input type="text" required value={form.organization} onChange={set('organization')}
                    placeholder="Acme Corp" className="cyber-input pl-9 text-sm" />
                </div>
              </div>
              <div>
                <label className="cyber-label">Department</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <select required value={form.department} onChange={set('department')}
                    className="cyber-input pl-9 text-sm appearance-none">
                    <option value="">Select dept...</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="cyber-label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={set('password')}
                    placeholder="Min 6 chars" className="cyber-input pl-9 pr-9 text-sm" />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="cyber-label">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input type={showPass ? 'text' : 'password'} required value={form.confirmPassword} onChange={set('confirmPassword')}
                    placeholder="Repeat password" className="cyber-input pl-9 text-sm" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="cyber-btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><Shield size={18} />Create Account &amp; Start Assessment</>
              )}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-cyber-blue hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

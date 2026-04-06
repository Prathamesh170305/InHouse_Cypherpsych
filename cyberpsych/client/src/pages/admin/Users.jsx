import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Filter, ChevronRight, User, AlertTriangle } from 'lucide-react'
import api from '../../utils/api'
import AdminLayout from '../../components/layout/AdminLayout'
import { scoreToColor, getRiskBadgeClass, formatDate } from '../../utils/helpers'

const RISK_LEVELS = ['', 'low', 'medium', 'high', 'critical']

export default function AdminUsers() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [riskLevel, setRiskLevel] = useState(searchParams.get('riskLevel') || '')
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchUsers()
  }, [page, riskLevel])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = { page, limit: 20 }
      if (search) params.search = search
      if (riskLevel) params.riskLevel = riskLevel
      const res = await api.get('/admin/users', { params })
      setUsers(res.data.data)
      setPagination(res.data.pagination)
    } catch {}
    finally { setLoading(false) }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    fetchUsers()
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">User Risk Profiles</h1>
            <p className="text-gray-400 mt-1">All users with their latest vulnerability scores</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="cyber-input pl-9 text-sm"
              />
            </div>
            <button type="submit" className="cyber-btn-primary px-4 py-2 text-sm">Search</button>
          </form>
          <select
            value={riskLevel}
            onChange={e => { setRiskLevel(e.target.value); setPage(1) }}
            className="cyber-input w-44 text-sm"
          >
            <option value="">All Risk Levels</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
            <option value="critical">Critical Risk</option>
          </select>
        </div>

        {/* Table */}
        <div className="cyber-card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-navy-700">
                <tr>
                  {['User', 'Organization', 'Department', 'Score', 'Risk Level', 'Last Assessment', ''].map(h => (
                    <th key={h} className="text-left text-gray-500 font-medium px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-16 text-gray-500">Loading...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-16 text-gray-500">No users found</td></tr>
                ) : (
                  users.map((u, i) => (
                    <motion.tr
                      key={u._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="border-b border-navy-800 hover:bg-navy-800/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue text-xs font-bold flex-shrink-0">
                            {u.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="text-white font-medium">{u.name}</p>
                            <p className="text-gray-500 text-xs">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{u.organization}</td>
                      <td className="px-4 py-3 text-gray-400">{u.department}</td>
                      <td className="px-4 py-3">
                        {u.latestAssessment ? (
                          <span className="text-lg font-bold" style={{ color: scoreToColor(u.latestAssessment.overallScore) }}>
                            {u.latestAssessment.overallScore}
                          </span>
                        ) : <span className="text-gray-600">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        {u.latestAssessment ? (
                          <span className={getRiskBadgeClass(u.latestAssessment.riskLevel)}>
                            {u.latestAssessment.riskLevel?.charAt(0).toUpperCase() + u.latestAssessment.riskLevel?.slice(1)}
                          </span>
                        ) : <span className="text-gray-600 text-xs">Not assessed</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {u.latestAssessment ? formatDate(u.latestAssessment.completedAt) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Link to={`/admin/users/${u._id}`}
                          className="flex items-center gap-1 text-cyber-blue hover:text-blue-400 text-xs font-medium">
                          View <ChevronRight size={12} />
                        </Link>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-navy-700">
              <p className="text-gray-500 text-sm">
                {((page - 1) * 20) + 1}–{Math.min(page * 20, pagination.total)} of {pagination.total} users
              </p>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg border border-navy-700 text-sm text-gray-400 hover:text-white disabled:opacity-30">
                  Previous
                </button>
                <button onClick={() => setPage(p => p + 1)} disabled={page >= pagination.pages}
                  className="px-3 py-1.5 rounded-lg border border-navy-700 text-sm text-gray-400 hover:text-white disabled:opacity-30">
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}

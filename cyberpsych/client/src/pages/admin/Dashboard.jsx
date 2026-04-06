import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts'
import { Users, Shield, AlertTriangle, TrendingUp, ChevronRight, Activity } from 'lucide-react'
import api from '../../utils/api'
import AdminLayout from '../../components/layout/AdminLayout'
import { RISK_COLORS, scoreToColor, formatDateTime, getRiskBadgeClass, FACTOR_LABELS } from '../../utils/helpers'

const RISK_PIE_COLORS = { low: '#10B981', medium: '#F59E0B', high: '#F97316', critical: '#EF4444' }

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(res => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-full min-h-screen">
        <div className="w-10 h-10 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  )

  const { summary, departmentRisk, scoreTrend, recentAssessments, factorAverages } = data || {}
  const riskDistData = summary?.riskDistribution
    ? Object.entries(summary.riskDistribution).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
    : []

  const factorAvgData = factorAverages ? Object.entries(factorAverages)
    .filter(([k]) => k !== '_id' && FACTOR_LABELS[k])
    .map(([k, v]) => ({ name: FACTOR_LABELS[k]?.split(' ')[0] || k, score: Math.round(v || 0) })) : []

  return (
    <AdminLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Security Risk Dashboard</h1>
          <p className="text-gray-400 mt-1">Organizational vulnerability overview</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<Users size={22} />}
            label="Total Users Assessed"
            value={summary?.totalUsers ?? '—'}
            color="text-cyber-blue"
            bg="bg-cyber-blue/10"
          />
          <StatCard
            icon={<Activity size={22} />}
            label="Total Assessments"
            value={summary?.totalAssessments ?? '—'}
            color="text-cyber-green"
            bg="bg-cyber-green/10"
          />
          <StatCard
            icon={<Shield size={22} />}
            label="Avg Vulnerability Score"
            value={summary?.avgVulnerabilityScore ?? '—'}
            valueColor={scoreToColor(summary?.avgVulnerabilityScore || 0)}
            color="text-yellow-400"
            bg="bg-yellow-400/10"
          />
          <StatCard
            icon={<AlertTriangle size={22} />}
            label="High/Critical Risk Users"
            value={(summary?.riskDistribution?.high || 0) + (summary?.riskDistribution?.critical || 0)}
            color="text-red-400"
            bg="bg-red-400/10"
          />
        </div>

        {/* Charts row 1 */}
        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          {/* Risk Distribution Pie */}
          <div className="cyber-card">
            <h3 className="text-base font-semibold text-white mb-4">Risk Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={riskDistData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" label={({ name, value }) => `${name} (${value})`} labelLine={false}>
                  {riskDistData.map((entry) => (
                    <Cell key={entry.name} fill={RISK_PIE_COLORS[entry.name.toLowerCase()] || '#6B7280'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-2 mt-2">
              {riskDistData.map(r => (
                <span key={r.name} className="flex items-center gap-1.5 text-xs text-gray-400">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_PIE_COLORS[r.name.toLowerCase()] }} />
                  {r.name}: {r.value}
                </span>
              ))}
            </div>
          </div>

          {/* Score Trend */}
          <div className="cyber-card lg:col-span-2">
            <h3 className="text-base font-semibold text-white mb-4">30-Day Score Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={scoreTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }}
                  formatter={(v) => [`${v}/100`, 'Avg Score']} />
                <Line type="monotone" dataKey="avgScore" stroke="#3B82F6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts row 2 */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Department Risk Bar */}
          <div className="cyber-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">Department Risk Scores</h3>
              <Link to="/admin/departments" className="text-xs text-cyber-blue hover:underline flex items-center gap-1">
                View all <ChevronRight size={12} />
              </Link>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={(departmentRisk || []).slice(0, 8)} layout="vertical" margin={{ left: 0, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 10 }} />
                <YAxis type="category" dataKey="_id" tick={{ fill: '#9CA3AF', fontSize: 11 }} width={90} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }}
                  formatter={(v) => [`${Math.round(v)}/100`, 'Avg Score']} />
                <Bar dataKey="avgScore" radius={[0, 4, 4, 0]}>
                  {(departmentRisk || []).map((d) => (
                    <Cell key={d._id} fill={scoreToColor(d.avgScore)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Factor Averages */}
          <div className="cyber-card">
            <h3 className="text-base font-semibold text-white mb-4">Org-Wide Factor Averages</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={factorAvgData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }}
                  formatter={(v) => [`${v}/100`, 'Avg Score']} />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {factorAvgData.map((f) => (
                    <Cell key={f.name} fill={scoreToColor(f.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Assessments */}
        <div className="cyber-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">Recent Assessments</h3>
            <Link to="/admin/users" className="text-xs text-cyber-blue hover:underline flex items-center gap-1">
              View all users <ChevronRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-700">
                  <th className="text-left text-gray-500 font-medium pb-3">User</th>
                  <th className="text-left text-gray-500 font-medium pb-3">Department</th>
                  <th className="text-left text-gray-500 font-medium pb-3">Score</th>
                  <th className="text-left text-gray-500 font-medium pb-3">Risk Level</th>
                  <th className="text-left text-gray-500 font-medium pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {(recentAssessments || []).map((a) => (
                  <tr key={a._id} className="border-b border-navy-800 hover:bg-navy-800/50 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue text-xs font-bold">
                          {a.userId?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white font-medium">{a.userId?.name}</p>
                          <p className="text-gray-500 text-xs">{a.userId?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-gray-400">{a.userId?.department}</td>
                    <td className="py-3">
                      <span className="font-bold" style={{ color: scoreToColor(a.overallScore) }}>{a.overallScore}</span>
                    </td>
                    <td className="py-3">
                      <span className={getRiskBadgeClass(a.riskLevel)}>
                        {a.riskLevel?.charAt(0).toUpperCase() + a.riskLevel?.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 text-gray-400 text-xs">{formatDateTime(a.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

function StatCard({ icon, label, value, color, bg, valueColor }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="cyber-card">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
      <p className="text-3xl font-extrabold mb-1" style={{ color: valueColor || undefined }}>
        <span className={!valueColor ? color : ''}>{value}</span>
      </p>
      <p className="text-gray-400 text-sm">{label}</p>
    </motion.div>
  )
}

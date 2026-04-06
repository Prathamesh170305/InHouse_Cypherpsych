import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Download, FileText, BarChart3, Users, Building2 } from 'lucide-react'
import api from '../../utils/api'
import AdminLayout from '../../components/layout/AdminLayout'
import { scoreToColor, getRiskBadgeClass, formatDate, FACTOR_LABELS } from '../../utils/helpers'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell,
  ResponsiveContainer, PieChart, Pie, Legend
} from 'recharts'

const RISK_COLORS = { low: '#10B981', medium: '#F59E0B', high: '#F97316', critical: '#EF4444' }

export default function AdminReports() {
  const [dashboard, setDashboard] = useState(null)
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [exportLoading, setExportLoading] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/departments')
    ]).then(([d, dept]) => {
      setDashboard(d.data.data)
      setDepartments(dept.data.departments)
    }).finally(() => setLoading(false))
  }, [])

  const handleExportCSV = async () => {
    setExportLoading(true)
    try {
      const res = await api.get('/admin/export?format=csv', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = `cyberpsych-report-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch {
      alert('Export failed')
    } finally {
      setExportLoading(false)
    }
  }

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  )

  const { summary, departmentRisk, factorAverages } = dashboard || {}

  const riskPieData = summary?.riskDistribution
    ? Object.entries(summary.riskDistribution).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value
      }))
    : []

  const factorData = factorAverages
    ? Object.entries(factorAverages)
        .filter(([k]) => k !== '_id' && FACTOR_LABELS[k])
        .map(([k, v]) => ({ name: FACTOR_LABELS[k], score: Math.round(v || 0) }))
    : []

  const topRiskDepts = [...departments].sort((a, b) => b.avgScore - a.avgScore).slice(0, 5)

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Organizational Risk Report</h1>
            <p className="text-gray-400 mt-1">Comprehensive security posture analysis</p>
          </div>
          <button
            onClick={handleExportCSV}
            disabled={exportLoading}
            className="cyber-btn-primary flex items-center gap-2"
          >
            <Download size={18} />
            {exportLoading ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>

        {/* Executive Summary */}
        <div className="cyber-card mb-8 border-l-4 border-l-cyber-blue">
          <div className="flex items-center gap-3 mb-4">
            <FileText size={20} className="text-cyber-blue" />
            <h2 className="text-lg font-bold text-white">Executive Summary</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Employees Assessed</p>
              <p className="text-3xl font-extrabold text-white">{summary?.totalUsers}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Organization Avg. Score</p>
              <p className="text-3xl font-extrabold" style={{ color: scoreToColor(summary?.avgVulnerabilityScore || 0) }}>
                {summary?.avgVulnerabilityScore}<span className="text-gray-500 text-lg">/100</span>
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">High/Critical Risk Employees</p>
              <p className="text-3xl font-extrabold text-red-400">
                {(summary?.riskDistribution?.high || 0) + (summary?.riskDistribution?.critical || 0)}
              </p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-navy-900/50 rounded-lg text-sm text-gray-400">
            <strong className="text-white">Assessment Date:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} |{' '}
            <strong className="text-white">Methodology:</strong> Psychometric Vulnerability Assessment (SeBIS / HAIS-Q adapted) |{' '}
            <strong className="text-white">Engine:</strong> Random Forest ML + Weighted Composite Scoring
          </div>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="cyber-card">
            <h3 className="text-base font-semibold text-white mb-4">Risk Level Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={riskPieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {riskPieData.map(e => (
                    <Cell key={e.name} fill={RISK_COLORS[e.name.toLowerCase()] || '#6B7280'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="cyber-card">
            <h3 className="text-base font-semibold text-white mb-4">Factor Vulnerability Averages</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={factorData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} width={120} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }}
                  formatter={(v) => [`${v}/100`, 'Avg Score']} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {factorData.map(f => <Cell key={f.name} fill={scoreToColor(f.score)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Highest Risk Departments */}
        <div className="cyber-card mb-8">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <Building2 size={18} className="text-red-400" />
            Top Risk Departments — Recommended Priority Focus
          </h3>
          <div className="space-y-4">
            {topRiskDepts.map((dept, i) => (
              <motion.div
                key={dept.department}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-3 bg-navy-900/50 rounded-lg"
              >
                <span className="text-2xl font-extrabold text-gray-600 w-8">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white font-medium">{dept.department}</span>
                    <span className="text-sm font-bold" style={{ color: scoreToColor(dept.avgScore) }}>{Math.round(dept.avgScore)}/100</span>
                  </div>
                  <div className="h-1.5 bg-navy-700 rounded-full">
                    <div className="h-full rounded-full" style={{ width: `${dept.avgScore}%`, backgroundColor: scoreToColor(dept.avgScore) }} />
                  </div>
                </div>
                <span className="text-gray-500 text-xs">{dept.userCount} users</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="cyber-card">
          <h3 className="text-base font-semibold text-white mb-4">Strategic Recommendations</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: 'Phishing Simulation Program', desc: 'Deploy monthly phishing simulations targeting Sales and Marketing departments — the highest risk groups.' },
              { title: 'Security Awareness Training', desc: 'Mandatory quarterly cybersecurity training for all departments with scores above 50.' },
              { title: 'Password Policy Enforcement', desc: 'Enforce password manager adoption and MFA for all users with Low Security Habits scores.' },
              { title: 'Social Engineering Workshops', desc: 'Conduct scenario-based social engineering exercises for departments with high Decision-Making risk.' }
            ].map((rec, i) => (
              <div key={i} className="p-4 bg-navy-900/50 rounded-xl border border-navy-700">
                <p className="font-semibold text-cyber-blue mb-1">{rec.title}</p>
                <p className="text-gray-400 text-sm">{rec.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

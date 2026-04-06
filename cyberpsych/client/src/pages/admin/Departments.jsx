import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend
} from 'recharts'
import { Building2, TrendingUp, Users } from 'lucide-react'
import api from '../../utils/api'
import AdminLayout from '../../components/layout/AdminLayout'
import { scoreToColor, getRiskBadgeClass, FACTOR_LABELS } from '../../utils/helpers'

const FACTOR_SHORT = {
  risk_perception: 'Risk Percep.',
  awareness_level: 'Awareness',
  impulsivity: 'Impulsivity',
  security_habits: 'Sec. Habits',
  compliance_behavior: 'Compliance',
  decision_making: 'Decision'
}

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDept, setSelectedDept] = useState(null)

  useEffect(() => {
    api.get('/admin/departments')
      .then(res => {
        setDepartments(res.data.departments)
        if (res.data.departments.length > 0) setSelectedDept(res.data.departments[0])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const radarData = selectedDept?.factorScores
    ? Object.entries(selectedDept.factorScores).map(([k, v]) => ({
        subject: FACTOR_SHORT[k] || k,
        score: Math.round(v || 0),
        fullMark: 100
      }))
    : []

  const barData = departments.map(d => ({
    name: d.department,
    score: Math.round(d.avgScore),
    users: d.userCount
  }))

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  )

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Department Risk Analysis</h1>
          <p className="text-gray-400 mt-1">Comparative vulnerability scores across departments</p>
        </div>

        {/* Overview bar chart */}
        <div className="cyber-card mb-6">
          <h3 className="text-base font-semibold text-white mb-4">Average Vulnerability Score by Department</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData} margin={{ bottom: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} angle={-30} textAnchor="end" interval={0} />
              <YAxis domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }}
                formatter={(v, name, props) => [`${v}/100 (${props.payload.users} users)`, 'Avg Score']}
              />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {barData.map((d) => (
                  <Cell key={d.name} fill={scoreToColor(d.score)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Department cards + detail */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Department list */}
          <div className="space-y-3">
            {departments.map(dept => (
              <motion.div
                key={dept.department}
                whileHover={{ scale: 1.01 }}
                onClick={() => setSelectedDept(dept)}
                className={`cyber-card cursor-pointer transition-all ${
                  selectedDept?.department === dept.department
                    ? 'border-cyber-blue/50 bg-cyber-blue/5'
                    : 'hover:border-navy-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 size={16} className="text-gray-500" />
                    <span className="font-medium text-white text-sm">{dept.department}</span>
                  </div>
                  <span className="text-xl font-bold" style={{ color: scoreToColor(dept.avgScore) }}>
                    {Math.round(dept.avgScore)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Users size={12} /> {dept.userCount} users</span>
                  <span className={getRiskBadgeClass(
                    dept.avgScore < 25 ? 'low' : dept.avgScore < 50 ? 'medium' : dept.avgScore < 75 ? 'high' : 'critical'
                  )}>
                    {dept.avgScore < 25 ? 'Low' : dept.avgScore < 50 ? 'Medium' : dept.avgScore < 75 ? 'High' : 'Critical'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Selected department detail */}
          {selectedDept && (
            <div className="lg:col-span-2 space-y-4">
              <div className="cyber-card">
                <h3 className="text-lg font-bold text-white mb-1">{selectedDept.department}</h3>
                <p className="text-gray-400 text-sm mb-4">{selectedDept.organization} • {selectedDept.userCount} users assessed</p>

                <RadarChart width={400} height={280} data={radarData} cx="50%" cy="50%">
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                  <Radar name={selectedDept.department} dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </div>

              {/* Factor breakdown */}
              <div className="cyber-card">
                <h4 className="font-semibold text-white mb-4">Factor Breakdown</h4>
                <div className="space-y-3">
                  {Object.entries(selectedDept.factorScores || {}).map(([key, score]) => (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-400">{FACTOR_LABELS[key] || key}</span>
                        <span className="font-bold" style={{ color: scoreToColor(score) }}>{Math.round(score)}</span>
                      </div>
                      <div className="h-1.5 bg-navy-700 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: scoreToColor(score) }}
                          initial={{ width: 0 }}
                          animate={{ width: `${score}%` }}
                          transition={{ duration: 0.6 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk breakdown */}
              <div className="cyber-card">
                <h4 className="font-semibold text-white mb-3">Risk Level Distribution</h4>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: 'Low', key: 'low', count: selectedDept.riskBreakdown?.low || 0, color: '#10B981' },
                    { label: 'Medium', key: 'medium', count: selectedDept.riskBreakdown?.medium || 0, color: '#F59E0B' },
                    { label: 'High', key: 'high', count: selectedDept.riskBreakdown?.high || 0, color: '#F97316' },
                    { label: 'Critical', key: 'critical', count: selectedDept.riskBreakdown?.critical || 0, color: '#EF4444' }
                  ].map(r => (
                    <div key={r.key} className="text-center p-3 bg-navy-900/50 rounded-lg border border-navy-700">
                      <p className="text-2xl font-bold" style={{ color: r.color }}>{r.count}</p>
                      <p className="text-gray-500 text-xs mt-1">{r.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}

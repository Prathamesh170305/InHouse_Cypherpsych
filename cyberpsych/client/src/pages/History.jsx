import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Shield, TrendingUp, Clock, ChevronRight, AlertTriangle } from 'lucide-react'
import api from '../utils/api'
import Navbar from '../components/layout/Navbar'
import { RISK_COLORS, scoreToColor, formatDate, getRiskBadgeClass } from '../utils/helpers'

export default function History() {
  const [assessments, setAssessments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/assessments/my/history')
      .then(res => setAssessments(res.data.assessments))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const trendData = [...assessments].reverse().map((a, i) => ({
    date: formatDate(a.completedAt),
    score: a.overallScore,
    riskLevel: a.riskLevel
  }))

  if (loading) return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-navy-900 cyber-grid-bg">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white">Assessment History</h1>
              <p className="text-gray-400 mt-1">{assessments.length} assessment{assessments.length !== 1 ? 's' : ''} completed</p>
            </div>
            <Link to="/assessment" className="cyber-btn-primary flex items-center gap-2">
              <Shield size={16} />
              New Assessment
            </Link>
          </div>

          {assessments.length === 0 ? (
            <div className="cyber-card text-center py-16">
              <Shield size={48} className="text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-300 mb-2">No Assessments Yet</h3>
              <p className="text-gray-500 mb-6">Complete your first psychometric assessment to see your risk profile.</p>
              <Link to="/assessment" className="cyber-btn-primary inline-flex items-center gap-2">
                Start Assessment <ChevronRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              {/* Trend Chart */}
              {trendData.length > 1 && (
                <div className="cyber-card mb-8">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <TrendingUp size={18} className="text-cyber-blue" />
                    Vulnerability Score Trend
                  </h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }}
                        labelStyle={{ color: '#fff' }}
                        formatter={(val) => [`${val}/100`, 'Vulnerability Score']}
                      />
                      <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={2.5} dot={{ fill: '#3B82F6', r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Assessment List */}
              <div className="space-y-4">
                {assessments.map((a, i) => (
                  <motion.div
                    key={a._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link to={`/results/${a._id}`} className="cyber-card-hover block">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center font-extrabold text-lg"
                            style={{ backgroundColor: `${scoreToColor(a.overallScore)}20`, color: scoreToColor(a.overallScore) }}>
                            {a.overallScore}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={getRiskBadgeClass(a.riskLevel)}>
                                {a.riskLevel?.charAt(0).toUpperCase() + a.riskLevel?.slice(1)} Risk
                              </span>
                              {i === 0 && (
                                <span className="text-xs bg-cyber-blue/20 text-cyber-blue px-2 py-0.5 rounded-full">Latest</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-gray-500 text-sm mt-1">
                              <Clock size={13} />
                              {formatDate(a.completedAt)}
                            </div>
                          </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-600" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}

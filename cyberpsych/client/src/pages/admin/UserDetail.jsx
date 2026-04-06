import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts'
import { ChevronLeft, User, Building2, Mail, Clock, Shield } from 'lucide-react'
import api from '../../utils/api'
import AdminLayout from '../../components/layout/AdminLayout'
import { scoreToColor, getRiskBadgeClass, formatDate, formatDateTime, FACTOR_LABELS, FACTOR_ICONS } from '../../utils/helpers'

export default function AdminUserDetail() {
  const { userId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedAssessment, setSelectedAssessment] = useState(null)

  useEffect(() => {
    api.get(`/admin/users/${userId}`)
      .then(res => {
        setData(res.data)
        if (res.data.assessments?.length > 0) setSelectedAssessment(res.data.assessments[0])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [userId])

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  )

  const { user, assessments } = data || {}

  const trendData = [...(assessments || [])].reverse().map(a => ({
    date: formatDate(a.completedAt),
    score: a.overallScore
  }))

  const radarData = selectedAssessment?.factorScores
    ? Object.entries(selectedAssessment.factorScores).map(([k, v]) => ({
        subject: FACTOR_LABELS[k]?.split(' ')[0] || k,
        score: v.score || 0,
        fullMark: 100
      }))
    : []

  return (
    <AdminLayout>
      <div className="p-8">
        <Link to="/admin/users" className="flex items-center gap-1 text-gray-400 hover:text-white text-sm mb-6 w-fit">
          <ChevronLeft size={16} /> Back to Users
        </Link>

        {/* User header */}
        <div className="cyber-card mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-cyber-blue/20 rounded-2xl flex items-center justify-center text-cyber-blue text-2xl font-bold">
                {user?.name?.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{user?.name}</h1>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-400 flex-wrap">
                  <span className="flex items-center gap-1"><Mail size={13} /> {user?.email}</span>
                  <span className="flex items-center gap-1"><Building2 size={13} /> {user?.organization}</span>
                  <span className="flex items-center gap-1"><User size={13} /> {user?.department}</span>
                  <span className="capitalize bg-navy-900 px-2 py-0.5 rounded text-xs">{user?.role}</span>
                </div>
              </div>
            </div>
            {selectedAssessment && (
              <div className="text-right">
                <p className="text-4xl font-extrabold" style={{ color: scoreToColor(selectedAssessment.overallScore) }}>
                  {selectedAssessment.overallScore}
                </p>
                <span className={getRiskBadgeClass(selectedAssessment.riskLevel)}>
                  {selectedAssessment.riskLevel?.charAt(0).toUpperCase() + selectedAssessment.riskLevel?.slice(1)} Risk
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Score trend */}
          {trendData.length > 0 && (
            <div className="cyber-card">
              <h3 className="text-base font-semibold text-white mb-4">Score History</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }}
                    formatter={(v) => [`${v}/100`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Radar */}
          {radarData.length > 0 && (
            <div className="cyber-card">
              <h3 className="text-base font-semibold text-white mb-4">Latest Factor Profile</h3>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                  <Radar dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Assessment list */}
        <div className="cyber-card">
          <h3 className="text-base font-semibold text-white mb-4">Assessment History ({assessments?.length})</h3>
          <div className="space-y-3">
            {(assessments || []).map((a, i) => (
              <button
                key={a._id}
                onClick={() => setSelectedAssessment(a)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedAssessment?._id === a._id
                    ? 'border-cyber-blue/50 bg-cyber-blue/5'
                    : 'border-navy-700 hover:border-navy-600'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {i === 0 && <span className="text-xs bg-cyber-blue/20 text-cyber-blue px-2 py-0.5 rounded-full">Latest</span>}
                    <span className="flex items-center gap-1 text-gray-500 text-xs">
                      <Clock size={11} /> {formatDateTime(a.completedAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={getRiskBadgeClass(a.riskLevel)}>
                      {a.riskLevel?.charAt(0).toUpperCase() + a.riskLevel?.slice(1)}
                    </span>
                    <span className="font-bold text-lg" style={{ color: scoreToColor(a.overallScore) }}>{a.overallScore}</span>
                  </div>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {Object.entries(a.factorScores || {}).map(([k, v]) => (
                    <div key={k} className="text-center">
                      <div className="text-sm">{FACTOR_ICONS[k]}</div>
                      <div className="text-xs font-bold" style={{ color: scoreToColor(v.score) }}>{v.score}</div>
                    </div>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

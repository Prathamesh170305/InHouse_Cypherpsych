import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts'
import { Shield, AlertTriangle, TrendingDown, Download, RefreshCw, ChevronRight, CheckCircle } from 'lucide-react'
import api from '../utils/api'
import Navbar from '../components/layout/Navbar'
import { FACTOR_LABELS, FACTOR_ICONS, FACTOR_COLORS, RISK_COLORS, scoreToColor, formatDateTime } from '../utils/helpers'

const RISK_CONFIG = {
  low: { label: 'Low Risk', color: '#10B981', bg: 'bg-green-900/20 border-green-700', textColor: 'text-green-400', icon: '🟢', desc: 'Excellent security posture. You demonstrate strong cybersecurity behaviors.' },
  medium: { label: 'Medium Risk', color: '#F59E0B', bg: 'bg-yellow-900/20 border-yellow-700', textColor: 'text-yellow-400', icon: '🟡', desc: 'Some areas need improvement. Review the recommendations below.' },
  high: { label: 'High Risk', color: '#F97316', bg: 'bg-orange-900/20 border-orange-700', textColor: 'text-orange-400', icon: '🟠', desc: 'Multiple risk factors identified. Immediate action recommended.' },
  critical: { label: 'Critical Risk', color: '#EF4444', bg: 'bg-red-900/20 border-red-800', textColor: 'text-red-400', icon: '🔴', desc: 'Critical vulnerability level. Mandatory security training required immediately.' }
}

export default function Results() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [assessment, setAssessment] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        if (id) {
          const res = await api.get(`/assessments/${id}`)
          setAssessment(res.data.assessment)
        } else {
          const res = await api.get('/assessments/my/latest')
          setAssessment(res.data.assessment)
        }
      } catch (err) {
        if (err.response?.status === 404) navigate('/assessment')
      } finally {
        setLoading(false)
      }
    }
    fetchAssessment()
  }, [id])

  if (loading) return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Analyzing your results...</p>
      </div>
    </div>
  )

  if (!assessment) return null

  const riskConfig = RISK_CONFIG[assessment.riskLevel] || RISK_CONFIG.medium
  const factorData = Object.entries(assessment.factorScores || {}).map(([key, val]) => ({
    factor: key,
    label: FACTOR_LABELS[key] || key,
    shortLabel: FACTOR_LABELS[key]?.split(' ')[0] || key,
    icon: FACTOR_ICONS[key],
    score: val.score || 0,
    riskLevel: val.riskLevel,
    recommendation: val.recommendation,
    color: FACTOR_COLORS[key]
  }))

  const radarData = factorData.map(f => ({
    subject: f.shortLabel,
    score: f.score,
    fullMark: 100
  }))

  const threatData = assessment.threatProfile ? [
    { name: 'Phishing', score: assessment.threatProfile.phishing || 0 },
    { name: 'Social Eng.', score: assessment.threatProfile.socialEngineering || 0 },
    { name: 'Insider Threat', score: assessment.threatProfile.insiderThreat || 0 },
    { name: 'Credential', score: assessment.threatProfile.credentialCompromise || 0 },
    { name: 'Policy Violation', score: assessment.threatProfile.policyViolation || 0 }
  ] : []

  return (
    <div className="min-h-screen bg-navy-900 cyber-grid-bg">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-navy-800 border border-navy-700 rounded-full text-sm text-gray-400 mb-4">
            <Shield size={14} className="text-cyber-blue" />
            Cybersecurity Behavior Scorecard
            <span className="text-gray-600">•</span>
            <span>{formatDateTime(assessment.completedAt)}</span>
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-2">Your Risk Assessment Results</h1>
          <p className="text-gray-400">Based on psychometric analysis of 6 dispositional risk factors</p>
        </motion.div>

        {/* Score + Risk Level Hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className={`cyber-card border-2 mb-8 ${riskConfig.bg}`}
        >
          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Score Gauge */}
            <div className="flex-shrink-0 text-center">
              <ScoreGauge score={assessment.overallScore} color={riskConfig.color} />
            </div>

            {/* Risk Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{riskConfig.icon}</span>
                <div>
                  <h2 className="text-3xl font-extrabold" style={{ color: riskConfig.color }}>
                    {riskConfig.label}
                  </h2>
                  <p className="text-gray-400 mt-1">{riskConfig.desc}</p>
                </div>
              </div>

              {/* Factor mini summary */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                {factorData.map(f => (
                  <div key={f.factor} className="flex items-center gap-2 p-2.5 bg-navy-900/60 rounded-lg">
                    <span>{f.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500 truncate">{f.label}</p>
                      <p className="text-sm font-bold" style={{ color: f.color }}>{f.score}</p>
                    </div>
                    <div className="ml-auto w-1 rounded-full h-8" style={{ backgroundColor: scoreToColor(f.score) }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Radar Chart */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="cyber-card">
            <h3 className="text-lg font-bold text-white mb-6">Factor Risk Profile</h3>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                <Radar name="Vulnerability" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Threat Bar Chart */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="cyber-card">
            <h3 className="text-lg font-bold text-white mb-6">Threat Exposure Profile</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={threatData} layout="vertical" margin={{ left: 0, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 12 }} width={90} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: 8 }}
                  labelStyle={{ color: '#fff' }}
                  formatter={(val) => [`${val}/100`, 'Vulnerability']}
                />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {threatData.map((entry) => (
                    <Cell key={entry.name} fill={scoreToColor(entry.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Factor Breakdown */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="cyber-card mb-8">
          <h3 className="text-lg font-bold text-white mb-6">Detailed Factor Analysis</h3>
          <div className="space-y-5">
            {factorData.map((f, i) => (
              <motion.div
                key={f.factor}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="p-4 rounded-xl bg-navy-900/50 border border-navy-700"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{f.icon}</span>
                    <div>
                      <p className="font-semibold text-white">{f.label}</p>
                      <p className="text-xs capitalize" style={{ color: scoreToColor(f.score) }}>
                        {f.riskLevel} risk
                      </p>
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold" style={{ color: f.color }}>{f.score}</span>
                </div>

                {/* Score bar */}
                <div className="h-2 bg-navy-800 rounded-full mb-3">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: scoreToColor(f.score) }}
                    initial={{ width: 0 }}
                    animate={{ width: `${f.score}%` }}
                    transition={{ duration: 0.8, delay: 0.4 + i * 0.05 }}
                  />
                </div>

                <p className="text-sm text-gray-400 flex items-start gap-2">
                  <CheckCircle size={14} className="text-cyber-green flex-shrink-0 mt-0.5" />
                  {f.recommendation}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recommendations */}
        {assessment.recommendations?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="cyber-card mb-8">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <AlertTriangle size={18} className="text-yellow-400" />
              Priority Action Items
            </h3>
            <div className="space-y-3">
              {assessment.recommendations.slice(0, 4).map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-navy-900/50 rounded-lg">
                  <span className="flex-shrink-0 w-6 h-6 bg-cyber-blue/20 text-cyber-blue rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  <p className="text-gray-300 text-sm">{rec}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/assessment" className="cyber-btn-outline flex items-center justify-center gap-2">
            <RefreshCw size={18} />
            Retake Assessment
          </Link>
          <Link to="/history" className="cyber-btn-primary flex items-center justify-center gap-2">
            View History
            <ChevronRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  )
}

function ScoreGauge({ score, color }) {
  const radius = 70
  const stroke = 10
  const normalizedRadius = radius - stroke / 2
  const circumference = 2 * Math.PI * normalizedRadius
  const strokeDashoffset = circumference - (score / 100) * circumference * 0.75
  const rotation = -135

  return (
    <div className="relative w-48 h-40 flex items-center justify-center">
      <svg width={160} height={140} viewBox="0 0 160 140">
        {/* Background arc */}
        <circle
          cx={80} cy={90}
          r={normalizedRadius}
          fill="none"
          stroke="#1E293B"
          strokeWidth={stroke}
          strokeDasharray={`${circumference * 0.75} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(${rotation} 80 90)`}
        />
        {/* Value arc */}
        <motion.circle
          cx={80} cy={90}
          r={normalizedRadius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${circumference * 0.75} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(${rotation} 80 90)`}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <motion.span
          className="text-5xl font-extrabold"
          style={{ color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {score}
        </motion.span>
        <span className="text-gray-500 text-sm">/ 100</span>
      </div>
    </div>
  )
}

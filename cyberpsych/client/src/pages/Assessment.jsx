import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, ChevronRight, ChevronLeft, Clock, Zap, CheckCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { FACTOR_LABELS, FACTOR_COLORS, FACTOR_ICONS } from '../utils/helpers'
import Navbar from '../components/layout/Navbar'

const FACTOR_ORDER = [
  'risk_perception', 'awareness_level', 'impulsivity',
  'security_habits', 'compliance_behavior', 'decision_making'
]

export default function Assessment() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [questions, setQuestions] = useState([])
  const [responses, setResponses] = useState({})
  const [currentGroup, setCurrentGroup] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [startTime] = useState(Date.now())
  const [streak, setStreak] = useState(0)

  // Group questions by factor
  const questionGroups = FACTOR_ORDER.map(factor => ({
    factor,
    label: FACTOR_LABELS[factor],
    icon: FACTOR_ICONS[factor],
    color: FACTOR_COLORS[factor],
    questions: questions.filter(q => q.factor === factor)
  })).filter(g => g.questions.length > 0)

  useEffect(() => {
    api.get('/questions').then(res => {
      setQuestions(res.data.questions)
    }).catch(() => {
      toast.error('Failed to load questions')
    }).finally(() => setLoading(false))
  }, [])

  const currentGroupData = questionGroups[currentGroup]
  const totalGroups = questionGroups.length
  const totalAnswered = Object.keys(responses).length
  const totalQuestions = questions.length
  const progress = totalQuestions > 0 ? (totalAnswered / totalQuestions) * 100 : 0

  // Check if current group is complete
  const currentGroupComplete = currentGroupData?.questions.every(q => responses[q._id] !== undefined)

  // Elapsed time
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const interval = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000)
    return () => clearInterval(interval)
  }, [startTime])

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  const estimatedTotal = 600 // 10 min estimate
  const remaining = Math.max(0, estimatedTotal - elapsed)

  const handleAnswer = (questionId, factor, value) => {
    const wasAnswered = responses[questionId] !== undefined
    setResponses(prev => ({ ...prev, [questionId]: { questionId, factor, value } }))
    if (!wasAnswered) setStreak(s => s + 1)
  }

  const handleSubmit = async () => {
    if (totalAnswered < totalQuestions) {
      toast.error(`Please answer all ${totalQuestions} questions`)
      return
    }
    setSubmitting(true)
    try {
      const responseArr = Object.values(responses)
      const duration = Math.floor((Date.now() - startTime) / 1000)
      const res = await api.post('/assessments', { responses: responseArr, duration })
      toast.success('Assessment submitted! Calculating your risk profile...')
      navigate(`/results/${res.data.assessment._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Loading assessment questions...</p>
      </div>
    </div>
  )

  if (questions.length === 0) return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center">
      <div className="text-center text-gray-400">
        <p>No questions available. Please run the seed script first.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-navy-900 cyber-grid-bg">
      <Navbar />

      {/* Top Progress Bar */}
      <div className="h-1 bg-navy-800">
        <motion.div
          className="h-full bg-gradient-to-r from-cyber-blue to-cyber-green"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header stats */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Clock size={15} className="text-cyber-blue" />
              <span>~{formatTime(remaining)} left</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Zap size={15} className="text-yellow-400" />
              <span className="text-yellow-400 font-medium">{streak}</span>
              <span>streak</span>
            </div>
          </div>
          <div className="text-sm text-gray-400">
            <span className="text-white font-medium">{totalAnswered}</span> / {totalQuestions} answered
          </div>
        </div>

        {/* Factor navigation tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {questionGroups.map((g, i) => {
            const groupAnswered = g.questions.every(q => responses[q._id])
            return (
              <button
                key={g.factor}
                onClick={() => setCurrentGroup(i)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all font-medium ${
                  i === currentGroup
                    ? 'text-white border-2'
                    : groupAnswered
                    ? 'bg-green-900/20 text-green-400 border border-green-800'
                    : 'bg-navy-800 text-gray-400 border border-navy-700 hover:border-navy-600'
                }`}
                style={i === currentGroup ? { borderColor: g.color, backgroundColor: `${g.color}15`, color: g.color } : {}}
              >
                <span>{g.icon}</span>
                {g.label}
                {groupAnswered && <CheckCircle size={14} className="text-green-400" />}
              </button>
            )
          })}
        </div>

        {/* Current Factor Section */}
        {currentGroupData && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentGroup}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25 }}
            >
              {/* Factor header */}
              <div className="flex items-center gap-3 mb-6 p-4 rounded-xl border"
                style={{ borderColor: `${currentGroupData.color}30`, backgroundColor: `${currentGroupData.color}08` }}>
                <span className="text-3xl">{currentGroupData.icon}</span>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: currentGroupData.color }}>
                    {currentGroupData.label}
                  </h2>
                  <p className="text-gray-400 text-sm">{currentGroupData.questions.length} questions in this section</p>
                </div>
              </div>

              {/* Questions */}
              <div className="space-y-6">
                {currentGroupData.questions.map((q, qi) => (
                  <QuestionCard
                    key={q._id}
                    question={q}
                    index={qi}
                    selectedValue={responses[q._id]?.value}
                    onAnswer={(value) => handleAnswer(q._id, q.factor, value)}
                    factorColor={currentGroupData.color}
                  />
                ))}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8">
                <button
                  onClick={() => setCurrentGroup(p => Math.max(0, p - 1))}
                  disabled={currentGroup === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-navy-700 text-gray-400 hover:border-navy-600 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                {currentGroup < totalGroups - 1 ? (
                  <button
                    onClick={() => setCurrentGroup(p => p + 1)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all ${
                      currentGroupComplete
                        ? 'bg-cyber-blue hover:bg-blue-600 text-white'
                        : 'bg-navy-800 text-gray-500 cursor-not-allowed border border-navy-700'
                    }`}
                    disabled={!currentGroupComplete}
                  >
                    Next Section
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={totalAnswered < totalQuestions || submitting}
                    className={`flex items-center gap-2 px-8 py-2.5 rounded-lg font-medium transition-all ${
                      totalAnswered >= totalQuestions
                        ? 'bg-gradient-to-r from-cyber-blue to-cyber-green text-white hover:opacity-90'
                        : 'bg-navy-800 text-gray-500 cursor-not-allowed border border-navy-700'
                    }`}
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><Shield size={18} />Submit Assessment</>
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

function QuestionCard({ question, index, selectedValue, onAnswer, factorColor }) {
  const isScenario = question.type === 'scenario'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`cyber-card transition-all duration-200 ${
        selectedValue !== undefined ? 'border-opacity-60' : ''
      }`}
      style={selectedValue !== undefined ? { borderColor: `${factorColor}40` } : {}}
    >
      <div className="flex items-start gap-3 mb-5">
        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-navy-900 border border-navy-700 flex items-center justify-center text-xs text-gray-400 font-mono">
          {index + 1}
        </span>
        <p className="text-white text-base leading-relaxed font-medium">{question.text}</p>
      </div>

      {isScenario ? (
        <div className="space-y-2">
          {question.options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onAnswer(opt.value)}
              className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-all duration-200 ${
                selectedValue === opt.value
                  ? 'text-white'
                  : 'border-navy-700 text-gray-400 hover:border-navy-600 hover:text-white hover:bg-navy-700/50'
              }`}
              style={selectedValue === opt.value ? {
                borderColor: factorColor,
                backgroundColor: `${factorColor}15`,
                color: factorColor
              } : {}}
            >
              <span className="flex items-center gap-2">
                <span className="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center"
                  style={selectedValue === opt.value ? { borderColor: factorColor } : { borderColor: '#475569' }}>
                  {selectedValue === opt.value && (
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: factorColor }} />
                  )}
                </span>
                {opt.label}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-500 mb-3 px-1">
            <span>Strongly Disagree</span>
            <span>Strongly Agree</span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(val => {
              const labels = ['', 'Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree']
              return (
                <button
                  key={val}
                  onClick={() => onAnswer(val)}
                  title={labels[val]}
                  className={`flex-1 py-3 rounded-lg border font-bold text-sm transition-all duration-200 ${
                    selectedValue === val
                      ? 'text-white scale-105'
                      : 'border-navy-700 text-gray-500 hover:border-navy-600 hover:text-gray-300'
                  }`}
                  style={selectedValue === val ? {
                    borderColor: factorColor,
                    backgroundColor: `${factorColor}20`,
                    color: factorColor,
                    boxShadow: `0 0 12px ${factorColor}30`
                  } : {}}
                >
                  {val}
                </button>
              )
            })}
          </div>
          <div className="flex justify-between text-xs text-gray-600 px-1 pt-1">
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span>4</span>
            <span>5</span>
          </div>
        </div>
      )}
    </motion.div>
  )
}

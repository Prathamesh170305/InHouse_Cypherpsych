import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield, Brain, Lock, AlertTriangle, BarChart3,
  ChevronRight, CheckCircle, Zap, Users, Target
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/layout/Navbar'

const features = [
  { icon: Brain, title: 'Psychometric Assessment', desc: '30 research-grade questions evaluating 6 dispositional cybersecurity factors based on validated instruments.' },
  { icon: Target, title: 'Precision Risk Scoring', desc: 'ML-powered composite vulnerability score (0-100) using Random Forest classification with weighted factor analysis.' },
  { icon: BarChart3, title: 'Visual Risk Dashboard', desc: 'Interactive radar charts, gauge dials, and trend analysis for comprehensive behavioral risk visualization.' },
  { icon: Users, title: 'Organizational Intelligence', desc: 'Department-level risk heatmaps, comparative benchmarks, and high-risk employee identification.' },
  { icon: Lock, title: 'Actionable Recommendations', desc: 'Personalized, factor-specific guidance mapped to real cyber threat categories.' },
  { icon: Zap, title: 'Real-Time Analysis', desc: 'Instant scoring via FastAPI microservice with fallback resilience for uninterrupted operations.' }
]

const factors = [
  { name: 'Risk Perception', color: 'text-cyber-blue', bg: 'bg-cyber-blue/10', desc: 'Threat identification ability' },
  { name: 'Awareness Level', color: 'text-cyber-green', bg: 'bg-cyber-green/10', desc: 'Security knowledge depth' },
  { name: 'Impulsivity', color: 'text-red-400', bg: 'bg-red-400/10', desc: 'Phishing susceptibility' },
  { name: 'Security Habits', color: 'text-purple-400', bg: 'bg-purple-400/10', desc: 'Password & 2FA behavior' },
  { name: 'Compliance', color: 'text-yellow-400', bg: 'bg-yellow-400/10', desc: 'Policy adherence rate' },
  { name: 'Decision-Making', color: 'text-cyan-400', bg: 'bg-cyan-400/10', desc: 'Pressure response patterns' }
]

const stats = [
  { value: '30', label: 'Research-Grade Questions' },
  { value: '6', label: 'Dispositional Factors' },
  { value: '100', label: 'Point Risk Scale' },
  { value: 'ML', label: 'Powered Scoring Engine' }
]

export default function Landing() {
  const { user, isAdmin } = useAuth()

  return (
    <div className="min-h-screen bg-navy-900 cyber-grid-bg">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-blue/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyber-green/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          <div className="text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-cyber-blue/10 border border-cyber-blue/20 rounded-full text-cyber-blue text-sm font-medium mb-8"
            >
              <div className="w-2 h-2 bg-cyber-blue rounded-full animate-pulse" />
              Neuromesh Lab Research Platform
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight mb-6"
            >
              <span className="text-white">Human Risk is the</span>
              <br />
              <span className="text-gradient">#1 Cyber Threat</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              CyberPsych measures <strong className="text-white">dispositional vulnerability</strong> — the personality-based
              factors that make individuals susceptible to phishing, social engineering,
              and insider threats. Not knowledge. Behavior.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              {user ? (
                isAdmin ? (
                  <Link to="/admin" className="cyber-btn-primary flex items-center gap-2 text-base px-8 py-4">
                    <BarChart3 size={20} />
                    Open Admin Dashboard
                  </Link>
                ) : (
                  <Link to="/assessment" className="cyber-btn-primary flex items-center gap-2 text-base px-8 py-4">
                    <Shield size={20} />
                    Start Your Assessment
                    <ChevronRight size={18} />
                  </Link>
                )
              ) : (
                <>
                  <Link to="/register" className="cyber-btn-primary flex items-center gap-2 text-base px-8 py-4">
                    <Shield size={20} />
                    Begin Assessment
                    <ChevronRight size={18} />
                  </Link>
                  <Link to="/login" className="cyber-btn-outline text-base px-8 py-4">
                    Sign In
                  </Link>
                </>
              )}
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-wrap justify-center gap-6 mt-10 text-sm text-gray-500"
            >
              {['Based on SeBIS & HAIS-Q', 'ML-Powered Scoring', 'Instant Results', 'Privacy First'].map(t => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle size={14} className="text-cyber-green" />
                  {t}
                </span>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-navy-700 bg-navy-800/30">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <p className="text-4xl font-extrabold text-gradient mb-1">{stat.value}</p>
                <p className="text-gray-400 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Factors */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-white mb-3">6 Dispositional Risk Factors</h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Adapted from validated psychometric instruments — Big Five, SeBIS, and HAIS-Q —
            mapped to real-world cyber threat categories.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {factors.map((f, i) => (
            <motion.div
              key={f.name}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
              viewport={{ once: true }}
              className="cyber-card hover:border-navy-600 transition-colors"
            >
              <div className={`w-10 h-10 ${f.bg} rounded-lg flex items-center justify-center mb-3`}>
                <span className="text-lg">{['🎯', '🧠', '⚡', '🔐', '📋', '⚖️'][i]}</span>
              </div>
              <h3 className={`font-semibold ${f.color} mb-1`}>{f.name}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-navy-800/30 border-y border-navy-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-3">Platform Capabilities</h2>
            <p className="text-gray-400">Enterprise-grade human risk intelligence for modern organizations</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="cyber-card"
                >
                  <div className="w-10 h-10 bg-cyber-blue/10 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="text-cyber-blue" size={20} />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold text-white mb-4">
            Know Your Organization's Human Risk
          </h2>
          <p className="text-gray-400 text-lg mb-8 max-w-xl mx-auto">
            Start with a 10-minute psychometric assessment. Get instant, personalized results.
          </p>
          {!user && (
            <Link to="/register" className="cyber-btn-primary inline-flex items-center gap-2 text-base px-10 py-4">
              <Shield size={20} />
              Start Free Assessment
              <ChevronRight size={18} />
            </Link>
          )}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-navy-700 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-gray-500 text-sm">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-cyber-blue" />
            <span>CyberPsych — Neuromesh Lab</span>
          </div>
          <p>Faculty Mentor: Ms. Deepa Mane | Human Risk Management Platform</p>
        </div>
      </footer>
    </div>
  )
}

export const RISK_COLORS = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#F97316',
  critical: '#EF4444'
}

export const RISK_BG = {
  low: 'bg-green-900/30 border-green-700 text-green-400',
  medium: 'bg-yellow-900/30 border-yellow-700 text-yellow-400',
  high: 'bg-orange-900/30 border-orange-700 text-orange-400',
  critical: 'bg-red-900/30 border-red-700 text-red-400'
}

export const FACTOR_LABELS = {
  risk_perception: 'Risk Perception',
  awareness_level: 'Awareness Level',
  impulsivity: 'Impulsivity',
  security_habits: 'Security Habits',
  compliance_behavior: 'Compliance Behavior',
  decision_making: 'Decision-Making'
}

export const FACTOR_ICONS = {
  risk_perception: '🎯',
  awareness_level: '🧠',
  impulsivity: '⚡',
  security_habits: '🔐',
  compliance_behavior: '📋',
  decision_making: '⚖️'
}

export const FACTOR_COLORS = {
  risk_perception: '#3B82F6',
  awareness_level: '#10B981',
  impulsivity: '#EF4444',
  security_habits: '#8B5CF6',
  compliance_behavior: '#F59E0B',
  decision_making: '#06B6D4'
}

export function getRiskBadgeClass(riskLevel) {
  return {
    low: 'risk-badge-low',
    medium: 'risk-badge-medium',
    high: 'risk-badge-high',
    critical: 'risk-badge-critical'
  }[riskLevel] || 'risk-badge-medium'
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function scoreToColor(score) {
  if (score < 25) return '#10B981'
  if (score < 50) return '#F59E0B'
  if (score < 75) return '#F97316'
  return '#EF4444'
}

export function scoreToRisk(score) {
  if (score < 25) return 'low'
  if (score < 50) return 'medium'
  if (score < 75) return 'high'
  return 'critical'
}

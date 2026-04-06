const axios = require('axios');
const Assessment = require('../models/Assessment');

exports.submitAssessment = async (req, res, next) => {
  try {
    const { responses, duration } = req.body;
    const userId = req.user._id;

    // Call Python scoring engine
    let scoreResult;
    try {
      const scoringResponse = await axios.post(
        `${process.env.SCORING_ENGINE_URL}/score`,
        { responses, userId: userId.toString() },
        { timeout: 10000 }
      );
      scoreResult = scoringResponse.data;
    } catch (scoringError) {
      console.error('Scoring engine error:', scoringError.message);
      // Fallback: basic scoring if engine is down
      scoreResult = basicFallbackScore(responses);
    }

    const assessment = await Assessment.create({
      userId,
      responses,
      factorScores: scoreResult.factorScores,
      overallScore: scoreResult.overallScore,
      riskLevel: scoreResult.riskLevel,
      recommendations: scoreResult.recommendations,
      threatProfile: scoreResult.threatProfile,
      duration
    });

    await assessment.populate('userId', 'name email department organization');

    res.status(201).json({
      success: true,
      message: 'Assessment submitted successfully',
      assessment
    });
  } catch (error) {
    next(error);
  }
};

exports.getAssessment = async (req, res, next) => {
  try {
    const assessment = await Assessment.findById(req.params.id)
      .populate('userId', 'name email department organization');

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment not found' });
    }

    // Only allow owner or admin to view
    if (
      assessment.userId._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, assessment });
  } catch (error) {
    next(error);
  }
};

exports.getUserAssessments = async (req, res, next) => {
  try {
    const targetUserId = req.params.userId || req.user._id;

    if (
      targetUserId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const assessments = await Assessment.find({ userId: targetUserId })
      .sort({ completedAt: -1 })
      .select('-responses')
      .populate('userId', 'name email department');

    res.json({ success: true, count: assessments.length, assessments });
  } catch (error) {
    next(error);
  }
};

exports.getMyLatestAssessment = async (req, res, next) => {
  try {
    const assessment = await Assessment.findOne({ userId: req.user._id })
      .sort({ completedAt: -1 })
      .populate('userId', 'name email department organization');

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'No assessments found' });
    }

    res.json({ success: true, assessment });
  } catch (error) {
    next(error);
  }
};

// Basic fallback scoring if Python service is unavailable
function basicFallbackScore(responses) {
  const factorGroups = {};
  responses.forEach(r => {
    if (!factorGroups[r.factor]) factorGroups[r.factor] = [];
    factorGroups[r.factor].push(r.value);
  });

  const factorScores = {};
  const factors = ['risk_perception', 'awareness_level', 'impulsivity', 'security_habits', 'compliance_behavior', 'decision_making'];
  const riskFactors = ['impulsivity']; // higher = more vulnerable
  const protectiveFactors = ['risk_perception', 'awareness_level', 'security_habits', 'compliance_behavior', 'decision_making'];

  let totalVulnerability = 0;

  factors.forEach(factor => {
    const vals = factorGroups[factor] || [3];
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;

    let vulnerabilityScore;
    if (riskFactors.includes(factor)) {
      vulnerabilityScore = ((avg - 1) / 4) * 100;
    } else {
      vulnerabilityScore = ((5 - avg) / 4) * 100;
    }

    const riskLevel = vulnerabilityScore < 25 ? 'low' : vulnerabilityScore < 50 ? 'medium' : vulnerabilityScore < 75 ? 'high' : 'critical';
    factorScores[factor] = {
      score: Math.round(vulnerabilityScore),
      riskLevel,
      recommendation: getRecommendation(factor, riskLevel)
    };
    totalVulnerability += vulnerabilityScore;
  });

  const overallScore = Math.round(totalVulnerability / factors.length);
  const riskLevel = overallScore < 25 ? 'low' : overallScore < 50 ? 'medium' : overallScore < 75 ? 'high' : 'critical';

  return {
    factorScores,
    overallScore,
    riskLevel,
    recommendations: factors.map(f => factorScores[f].recommendation),
    threatProfile: {
      phishing: factorScores.impulsivity?.score || 50,
      socialEngineering: factorScores.decision_making?.score || 50,
      insiderThreat: factorScores.compliance_behavior?.score || 50,
      credentialCompromise: factorScores.security_habits?.score || 50,
      policyViolation: factorScores.compliance_behavior?.score || 50
    }
  };
}

function getRecommendation(factor, riskLevel) {
  const recs = {
    risk_perception: {
      low: 'Excellent threat awareness. Continue regular security briefings.',
      medium: 'Improve threat recognition through phishing simulation exercises.',
      high: 'Enroll in cybersecurity awareness training immediately.',
      critical: 'Urgent: Complete mandatory security awareness certification.'
    },
    awareness_level: {
      low: 'Strong security knowledge. Consider becoming a security champion.',
      medium: 'Review current security policies and best practices.',
      high: 'Complete cybersecurity fundamentals course.',
      critical: 'Immediate cybersecurity training required.'
    },
    impulsivity: {
      low: 'Thoughtful decision-making reduces phishing risk significantly.',
      medium: 'Practice the "pause and verify" technique before clicking links.',
      high: 'High impulsivity increases phishing risk. Enable link pre-checking tools.',
      critical: 'Critical phishing risk. Enable strict email filtering and URL scanning.'
    },
    security_habits: {
      low: 'Excellent security hygiene. Lead by example.',
      medium: 'Enable 2FA on all accounts and use a password manager.',
      high: 'Immediately update passwords and enable multi-factor authentication.',
      critical: 'Critical: Change all passwords, enable 2FA, run security audit.'
    },
    compliance_behavior: {
      low: 'High compliance. You\'re a security asset to the organization.',
      medium: 'Review and recommit to security policies quarterly.',
      high: 'Policy violations create organizational risk. Schedule compliance review.',
      critical: 'Immediate compliance training required. Policy violations are unacceptable.'
    },
    decision_making: {
      low: 'Excellent under-pressure decision-making. Low social engineering risk.',
      medium: 'Practice social engineering scenarios to strengthen decision-making.',
      high: 'High vulnerability to social engineering. Use verification protocols.',
      critical: 'Critical social engineering risk. Mandatory security scenario training.'
    }
  };
  return recs[factor]?.[riskLevel] || 'Complete security awareness training.';
}

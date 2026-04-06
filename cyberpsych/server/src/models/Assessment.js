const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  factor: { type: String, required: true },
  value: { type: Number, required: true, min: 1, max: 5 }
}, { _id: false });

const factorScoreSchema = new mongoose.Schema({
  score: { type: Number, required: true },
  label: { type: String },
  riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
  recommendation: { type: String }
}, { _id: false });

const assessmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  responses: [responseSchema],
  factorScores: {
    risk_perception: factorScoreSchema,
    awareness_level: factorScoreSchema,
    impulsivity: factorScoreSchema,
    security_habits: factorScoreSchema,
    compliance_behavior: factorScoreSchema,
    decision_making: factorScoreSchema
  },
  overallScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  recommendations: [{ type: String }],
  threatProfile: {
    phishing: Number,
    socialEngineering: Number,
    insiderThreat: Number,
    credentialCompromise: Number,
    policyViolation: Number
  },
  completedAt: {
    type: Date,
    default: Date.now
  },
  duration: {
    type: Number // seconds taken
  }
}, {
  timestamps: true
});

// Index for quick lookups
assessmentSchema.index({ userId: 1, completedAt: -1 });
assessmentSchema.index({ riskLevel: 1 });
assessmentSchema.index({ overallScore: 1 });

module.exports = mongoose.model('Assessment', assessmentSchema);

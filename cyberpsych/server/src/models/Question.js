const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  value: { type: Number, required: true },
  label: { type: String, required: true }
}, { _id: false });

const questionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true
  },
  factor: {
    type: String,
    required: true,
    enum: [
      'risk_perception',
      'awareness_level',
      'impulsivity',
      'security_habits',
      'compliance_behavior',
      'decision_making'
    ]
  },
  type: {
    type: String,
    enum: ['likert', 'scenario'],
    default: 'likert'
  },
  options: {
    type: [optionSchema],
    default: [
      { value: 1, label: 'Strongly Disagree' },
      { value: 2, label: 'Disagree' },
      { value: 3, label: 'Neutral' },
      { value: 4, label: 'Agree' },
      { value: 5, label: 'Strongly Agree' }
    ]
  },
  weight: {
    type: Number,
    default: 1.0,
    min: 0.1,
    max: 3.0
  },
  isReversed: {
    type: Boolean,
    default: false
  },
  orderIndex: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Question', questionSchema);

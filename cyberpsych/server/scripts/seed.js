const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Assessment = require('../src/models/Assessment');
const Question = require('../src/models/Question');
const Organization = require('../src/models/Organization');
const QUESTIONS = require('./questionBank');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyberpsych';

const ORGANIZATIONS = [
  {
    name: 'TechNova Solutions',
    industry: 'Technology',
    departments: ['Engineering', 'IT Security', 'Product', 'Marketing', 'Sales', 'HR', 'Finance']
  },
  {
    name: 'FinEdge Capital',
    industry: 'Finance',
    departments: ['Trading', 'Risk Management', 'IT', 'Compliance', 'Sales', 'Marketing', 'Operations']
  },
  {
    name: 'MediCore Health',
    industry: 'Healthcare',
    departments: ['Clinical IT', 'Administration', 'Research', 'Marketing', 'HR', 'Finance', 'Operations']
  }
];

// Department risk profiles (higher = more vulnerable)
const DEPT_RISK_PROFILES = {
  'Engineering': { base: 25, variance: 15 },
  'IT Security': { base: 15, variance: 10 },
  'IT': { base: 20, variance: 15 },
  'Clinical IT': { base: 22, variance: 12 },
  'Product': { base: 35, variance: 20 },
  'Research': { base: 38, variance: 18 },
  'Risk Management': { base: 28, variance: 15 },
  'Compliance': { base: 30, variance: 15 },
  'Operations': { base: 45, variance: 20 },
  'Administration': { base: 50, variance: 22 },
  'Finance': { base: 48, variance: 20 },
  'Trading': { base: 52, variance: 22 },
  'HR': { base: 55, variance: 20 },
  'Marketing': { base: 65, variance: 18 },
  'Sales': { base: 70, variance: 15 }
};

const FIRST_NAMES = ['James', 'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'William', 'Sophia',
  'Benjamin', 'Isabella', 'Lucas', 'Mia', 'Henry', 'Charlotte', 'Alexander', 'Amelia',
  'Michael', 'Harper', 'Ethan', 'Evelyn', 'Daniel', 'Abigail', 'Matthew', 'Emily',
  'Aiden', 'Elizabeth', 'Logan', 'Sofia', 'Jackson', 'Avery', 'Sebastian', 'Ella',
  'Jack', 'Scarlett', 'Owen', 'Grace', 'Samuel', 'Chloe', 'Ryan', 'Victoria',
  'Nathan', 'Riley', 'Caleb', 'Aria', 'Christian', 'Lily', 'Isaiah', 'Aurora',
  'Mason', 'Zoey', 'Elijah', 'Penelope', 'Carter', 'Layla', 'Jayden', 'Nora'];

const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson',
  'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez',
  'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores'];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function generateFactorScore(baseVulnerability) {
  const variance = 15;
  const score = clamp(
    Math.round(baseVulnerability + (Math.random() - 0.5) * variance * 2),
    0, 100
  );
  const riskLevel = score < 25 ? 'low' : score < 50 ? 'medium' : score < 75 ? 'high' : 'critical';
  return { score, riskLevel };
}

function getRiskLevel(score) {
  if (score < 25) return 'low';
  if (score < 50) return 'medium';
  if (score < 75) return 'high';
  return 'critical';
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
      medium: 'Review current security policies and best practices quarterly.',
      high: 'Complete a cybersecurity fundamentals course within 30 days.',
      critical: 'Immediate cybersecurity training required — escalate to manager.'
    },
    impulsivity: {
      low: 'Thoughtful decision-making significantly reduces phishing susceptibility.',
      medium: 'Practice the pause-and-verify technique before clicking links.',
      high: 'High impulsivity detected. Enable link pre-checking and strict email filters.',
      critical: 'Critical phishing risk. Enable URL scanning and mandatory phishing training.'
    },
    security_habits: {
      low: 'Excellent security hygiene. You are a role model for the organization.',
      medium: 'Enable 2FA on all accounts and adopt a password manager.',
      high: 'Immediately update all passwords and enable multi-factor authentication.',
      critical: 'Critical: Full security audit required. Change all passwords, enable 2FA now.'
    },
    compliance_behavior: {
      low: 'High policy compliance. You are a security asset to this organization.',
      medium: 'Review and recommit to security policies quarterly.',
      high: 'Policy violations create organizational risk. Schedule compliance review.',
      critical: 'Immediate compliance training required. Violations cannot continue.'
    },
    decision_making: {
      low: 'Excellent under-pressure decision-making reduces social engineering risk.',
      medium: 'Practice social engineering scenarios to strengthen decision-making.',
      high: 'Vulnerable to social engineering. Implement mandatory verification protocols.',
      critical: 'Critical social engineering risk. Mandatory security scenario training now.'
    }
  };
  return recs[factor]?.[riskLevel] || 'Complete security awareness training.';
}

function generateAssessmentData(deptProfile, insertedQuestions) {
  const baseScore = clamp(
    Math.round(deptProfile.base + (Math.random() - 0.5) * deptProfile.variance * 2),
    5, 95
  );

  const factors = ['risk_perception', 'awareness_level', 'impulsivity', 'security_habits', 'compliance_behavior', 'decision_making'];
  const factorScores = {};

  factors.forEach(factor => {
    const fs = generateFactorScore(baseScore);
    factorScores[factor] = {
      score: fs.score,
      riskLevel: fs.riskLevel,
      recommendation: getRecommendation(factor, fs.riskLevel)
    };
  });

  const overallScore = clamp(
    Math.round(Object.values(factorScores).reduce((s, f) => s + f.score, 0) / factors.length),
    0, 100
  );

  const riskLevel = getRiskLevel(overallScore);

  // Generate mock responses (30 questions)
  const responses = insertedQuestions.map(q => {
    const factor = q.factor;
    const factorScore = factorScores[factor].score;
    // Convert vulnerability score to Likert-scale response
    let likertVal;
    if (q.isReversed) {
      // Higher response = more vulnerable (e.g., "I click without thinking")
      likertVal = Math.round(1 + (factorScore / 100) * 4);
    } else {
      // Higher response = less vulnerable (e.g., "I can identify phishing")
      likertVal = Math.round(5 - (factorScore / 100) * 4);
    }
    likertVal = clamp(likertVal + Math.round((Math.random() - 0.5) * 2), 1, 5);
    return {
      questionId: q._id,
      factor: q.factor,
      value: likertVal
    };
  });

  return {
    responses,
    factorScores,
    overallScore,
    riskLevel,
    recommendations: factors.map(f => factorScores[f].recommendation),
    threatProfile: {
      phishing: factorScores.impulsivity.score,
      socialEngineering: factorScores.decision_making.score,
      insiderThreat: factorScores.compliance_behavior.score,
      credentialCompromise: factorScores.security_habits.score,
      policyViolation: factorScores.compliance_behavior.score
    }
  };
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Assessment.deleteMany({}),
      Question.deleteMany({}),
      Organization.deleteMany({})
    ]);
    console.log('🗑️  Cleared existing data');

    // Seed organizations
    const orgs = await Organization.insertMany(ORGANIZATIONS);
    console.log(`✅ Created ${orgs.length} organizations`);

    // Seed questions
    const questions = await Question.insertMany(QUESTIONS);
    console.log(`✅ Created ${questions.length} questions`);

    // Create admin user
    const adminUser = await User.create({
      name: 'Dr. Deepa Mane',
      email: 'admin@neuromeshlab.com',
      passwordHash: 'Admin@123',
      department: 'IT Security',
      organization: 'TechNova Solutions',
      role: 'admin'
    });
    console.log('✅ Created admin user: admin@neuromeshlab.com / Admin@123');

    // Seed regular users
    const users = [];
    const emailsUsed = new Set();

    for (const org of ORGANIZATIONS) {
      for (const dept of org.departments) {
        const usersInDept = Math.floor(Math.random() * 5) + 5; // 5-9 per dept
        for (let i = 0; i < usersInDept; i++) {
          let email;
          let name;
          do {
            const firstName = randomFrom(FIRST_NAMES);
            const lastName = randomFrom(LAST_NAMES);
            name = `${firstName} ${lastName}`;
            const orgSlug = org.name.toLowerCase().replace(/\s+/g, '').substring(0, 8);
            email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 99)}@${orgSlug}.com`;
          } while (emailsUsed.has(email));
          emailsUsed.add(email);

          users.push({
            name,
            email,
            passwordHash: await bcrypt.hash('Password@123', 12),
            department: dept,
            organization: org.name,
            role: Math.random() < 0.1 ? 'manager' : 'employee',
            createdAt: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000)
          });
        }
      }
    }

    // Use insertMany with pre-hashed passwords (bypass pre-save hook)
    const createdUsers = await User.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Generate assessments for each user
    const assessments = [];
    for (const user of createdUsers) {
      const deptProfile = DEPT_RISK_PROFILES[user.department] || { base: 50, variance: 20 };
      const numAssessments = Math.floor(Math.random() * 3) + 1; // 1-3 assessments per user

      for (let attempt = 0; attempt < numAssessments; attempt++) {
        const assessmentData = generateAssessmentData(deptProfile, questions);
        const daysAgo = Math.floor(Math.random() * 90) + (attempt * 30);
        assessments.push({
          userId: user._id,
          responses: assessmentData.responses,
          factorScores: assessmentData.factorScores,
          overallScore: assessmentData.overallScore,
          riskLevel: assessmentData.riskLevel,
          recommendations: assessmentData.recommendations,
          threatProfile: assessmentData.threatProfile,
          duration: Math.floor(Math.random() * 600) + 300,
          completedAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)
        });
      }
    }

    await Assessment.insertMany(assessments);
    console.log(`✅ Created ${assessments.length} assessments for ${createdUsers.length} users`);

    // Stats summary
    const riskCounts = { low: 0, medium: 0, high: 0, critical: 0 };
    assessments.forEach(a => riskCounts[a.riskLevel]++);
    console.log('\n📊 Risk Distribution:');
    console.log(`   Low:      ${riskCounts.low}`);
    console.log(`   Medium:   ${riskCounts.medium}`);
    console.log(`   High:     ${riskCounts.high}`);
    console.log(`   Critical: ${riskCounts.critical}`);
    console.log('\n🎉 Seed complete!');
    console.log('🔑 Admin login: admin@neuromeshlab.com / Admin@123');
    console.log('👤 User login:  any user email / Password@123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();

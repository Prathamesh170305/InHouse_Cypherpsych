const User = require('../models/User');
const Assessment = require('../models/Assessment');

exports.getDashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalAssessments, riskDistribution, avgScore] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      Assessment.countDocuments(),
      Assessment.aggregate([
        { $group: { _id: '$riskLevel', count: { $sum: 1 } } }
      ]),
      Assessment.aggregate([
        { $group: { _id: null, avg: { $avg: '$overallScore' } } }
      ])
    ]);

    // Department risk breakdown
    const departmentRisk = await Assessment.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $group: {
          _id: '$user.department',
          avgScore: { $avg: '$overallScore' },
          count: { $sum: 1 },
          highRisk: {
            $sum: {
              $cond: [{ $in: ['$riskLevel', ['high', 'critical']] }, 1, 0]
            }
          }
        }
      },
      { $sort: { avgScore: -1 } }
    ]);

    // Score trend (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const scoreTrend = await Assessment.aggregate([
      { $match: { completedAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$completedAt' },
            month: { $month: '$completedAt' },
            day: { $dayOfMonth: '$completedAt' }
          },
          avgScore: { $avg: '$overallScore' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Recent assessments
    const recentAssessments = await Assessment.find()
      .sort({ completedAt: -1 })
      .limit(10)
      .populate('userId', 'name email department organization')
      .select('overallScore riskLevel completedAt factorScores');

    // Factor averages across org
    const factorAverages = await Assessment.aggregate([
      {
        $group: {
          _id: null,
          risk_perception: { $avg: '$factorScores.risk_perception.score' },
          awareness_level: { $avg: '$factorScores.awareness_level.score' },
          impulsivity: { $avg: '$factorScores.impulsivity.score' },
          security_habits: { $avg: '$factorScores.security_habits.score' },
          compliance_behavior: { $avg: '$factorScores.compliance_behavior.score' },
          decision_making: { $avg: '$factorScores.decision_making.score' }
        }
      }
    ]);

    const riskDist = { low: 0, medium: 0, high: 0, critical: 0 };
    riskDistribution.forEach(r => { riskDist[r._id] = r.count; });

    res.json({
      success: true,
      data: {
        summary: {
          totalUsers,
          totalAssessments,
          avgVulnerabilityScore: Math.round(avgScore[0]?.avg || 0),
          riskDistribution: riskDist
        },
        departmentRisk,
        scoreTrend: scoreTrend.map(t => ({
          date: `${t._id.year}-${String(t._id.month).padStart(2, '0')}-${String(t._id.day).padStart(2, '0')}`,
          avgScore: Math.round(t.avgScore),
          count: t.count
        })),
        recentAssessments,
        factorAverages: factorAverages[0] || {}
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, department, organization, riskLevel } = req.query;

    const userFilter = {};
    if (search) {
      userFilter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (department) userFilter.department = department;
    if (organization) userFilter.organization = organization;

    const users = await User.find(userFilter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Get latest assessment for each user
    const userIds = users.map(u => u._id);
    const latestAssessments = await Assessment.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $sort: { completedAt: -1 } },
      {
        $group: {
          _id: '$userId',
          overallScore: { $first: '$overallScore' },
          riskLevel: { $first: '$riskLevel' },
          completedAt: { $first: '$completedAt' },
          assessmentCount: { $sum: 1 }
        }
      }
    ]);

    const assessmentMap = {};
    latestAssessments.forEach(a => {
      assessmentMap[a._id.toString()] = a;
    });

    const usersWithScores = users.map(u => ({
      ...u.toJSON(),
      latestAssessment: assessmentMap[u._id.toString()] || null
    }));

    // Filter by risk level if requested
    const filtered = riskLevel
      ? usersWithScores.filter(u => u.latestAssessment?.riskLevel === riskLevel)
      : usersWithScores;

    const total = await User.countDocuments(userFilter);

    res.json({
      success: true,
      data: filtered,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

exports.getDepartments = async (req, res, next) => {
  try {
    const departments = await Assessment.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $group: {
          _id: { dept: '$user.department', org: '$user.organization' },
          avgScore: { $avg: '$overallScore' },
          userCount: { $addToSet: '$userId' },
          assessmentCount: { $sum: 1 },
          risk_perception: { $avg: '$factorScores.risk_perception.score' },
          awareness_level: { $avg: '$factorScores.awareness_level.score' },
          impulsivity: { $avg: '$factorScores.impulsivity.score' },
          security_habits: { $avg: '$factorScores.security_habits.score' },
          compliance_behavior: { $avg: '$factorScores.compliance_behavior.score' },
          decision_making: { $avg: '$factorScores.decision_making.score' },
          lowRisk: { $sum: { $cond: [{ $eq: ['$riskLevel', 'low'] }, 1, 0] } },
          mediumRisk: { $sum: { $cond: [{ $eq: ['$riskLevel', 'medium'] }, 1, 0] } },
          highRisk: { $sum: { $cond: [{ $eq: ['$riskLevel', 'high'] }, 1, 0] } },
          criticalRisk: { $sum: { $cond: [{ $eq: ['$riskLevel', 'critical'] }, 1, 0] } }
        }
      },
      {
        $project: {
          department: '$_id.dept',
          organization: '$_id.org',
          avgScore: { $round: ['$avgScore', 1] },
          userCount: { $size: '$userCount' },
          assessmentCount: 1,
          factorScores: {
            risk_perception: { $round: ['$risk_perception', 1] },
            awareness_level: { $round: ['$awareness_level', 1] },
            impulsivity: { $round: ['$impulsivity', 1] },
            security_habits: { $round: ['$security_habits', 1] },
            compliance_behavior: { $round: ['$compliance_behavior', 1] },
            decision_making: { $round: ['$decision_making', 1] }
          },
          riskBreakdown: {
            low: '$lowRisk',
            medium: '$mediumRisk',
            high: '$highRisk',
            critical: '$criticalRisk'
          }
        }
      },
      { $sort: { avgScore: -1 } }
    ]);

    res.json({ success: true, departments });
  } catch (error) {
    next(error);
  }
};

exports.getHighRiskUsers = async (req, res, next) => {
  try {
    const highRisk = await Assessment.aggregate([
      { $match: { riskLevel: { $in: ['high', 'critical'] } } },
      { $sort: { overallScore: -1, completedAt: -1 } },
      {
        $group: {
          _id: '$userId',
          overallScore: { $first: '$overallScore' },
          riskLevel: { $first: '$riskLevel' },
          completedAt: { $first: '$completedAt' },
          factorScores: { $first: '$factorScores' },
          threatProfile: { $first: '$threatProfile' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      { $sort: { overallScore: -1 } },
      { $limit: 50 }
    ]);

    res.json({ success: true, count: highRisk.length, users: highRisk });
  } catch (error) {
    next(error);
  }
};

exports.getUserDetail = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const assessments = await Assessment.find({ userId: req.params.userId })
      .sort({ completedAt: -1 })
      .select('-responses');

    res.json({ success: true, user, assessments });
  } catch (error) {
    next(error);
  }
};

exports.exportData = async (req, res, next) => {
  try {
    const { format = 'json', organization } = req.query;

    const filter = {};
    if (organization) {
      const users = await User.find({ organization }).select('_id');
      filter.userId = { $in: users.map(u => u._id) };
    }

    const assessments = await Assessment.find(filter)
      .populate('userId', 'name email department organization role')
      .select('-responses')
      .sort({ completedAt: -1 });

    if (format === 'csv') {
      const fields = ['user.name', 'user.email', 'user.department', 'user.organization',
        'overallScore', 'riskLevel', 'completedAt'];
      const csv = [fields.join(',')];
      assessments.forEach(a => {
        csv.push([
          a.userId?.name || '',
          a.userId?.email || '',
          a.userId?.department || '',
          a.userId?.organization || '',
          a.overallScore,
          a.riskLevel,
          a.completedAt?.toISOString() || ''
        ].join(','));
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=cyberpsych-report.csv');
      return res.send(csv.join('\n'));
    }

    res.json({ success: true, count: assessments.length, data: assessments });
  } catch (error) {
    next(error);
  }
};

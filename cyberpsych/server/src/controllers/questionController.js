const Question = require('../models/Question');

exports.getQuestions = async (req, res, next) => {
  try {
    const { factor } = req.query;
    const filter = { isActive: true };
    if (factor) filter.factor = factor;

    const questions = await Question.find(filter)
      .sort({ factor: 1, orderIndex: 1 })
      .select('-createdAt -updatedAt -__v');

    res.json({
      success: true,
      count: questions.length,
      questions
    });
  } catch (error) {
    next(error);
  }
};

exports.createQuestion = async (req, res, next) => {
  try {
    const question = await Question.create(req.body);
    res.status(201).json({ success: true, question });
  } catch (error) {
    next(error);
  }
};

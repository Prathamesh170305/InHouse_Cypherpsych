const Joi = require('joi');

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const messages = error.details.map(d => d.message.replace(/"/g, ''));
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }
  next();
};

const schemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    department: Joi.string().min(1).max(100).required(),
    organization: Joi.string().min(1).max(100).required(),
    role: Joi.string().valid('employee', 'admin', 'manager').default('employee')
  }),
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),
  submitAssessment: Joi.object({
    responses: Joi.array().items(
      Joi.object({
        questionId: Joi.string().required(),
        factor: Joi.string().required(),
        value: Joi.number().min(1).max(5).required()
      })
    ).min(10).required(),
    duration: Joi.number().optional()
  })
};

module.exports = { validate, schemas };

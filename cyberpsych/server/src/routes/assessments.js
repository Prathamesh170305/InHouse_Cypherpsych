const express = require('express');
const router = express.Router();
const {
  submitAssessment,
  getAssessment,
  getUserAssessments,
  getMyLatestAssessment
} = require('../controllers/assessmentController');
const { protect } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

router.post('/', protect, validate(schemas.submitAssessment), submitAssessment);
router.get('/my/latest', protect, getMyLatestAssessment);
router.get('/my/history', protect, (req, res, next) => {
  req.params.userId = req.user._id;
  getUserAssessments(req, res, next);
});
router.get('/:id', protect, getAssessment);
router.get('/user/:userId', protect, getUserAssessments);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getAllUsers,
  getDepartments,
  getHighRiskUsers,
  getUserDetail,
  exportData
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/users', getAllUsers);
router.get('/departments', getDepartments);
router.get('/high-risk', getHighRiskUsers);
router.get('/users/:userId', getUserDetail);
router.get('/export', exportData);

module.exports = router;

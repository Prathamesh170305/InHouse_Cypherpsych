const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// Get current user profile
router.get('/profile', protect, async (req, res, next) => {
  try {
    res.json({ success: true, user: req.user });
  } catch (error) {
    next(error);
  }
});

// Update profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const allowedFields = ['name', 'department', 'organization'];
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

// Admin: get all organizations/departments for dropdowns
router.get('/meta/organizations', protect, async (req, res, next) => {
  try {
    const orgs = await User.distinct('organization');
    const depts = await User.distinct('department');
    res.json({ success: true, organizations: orgs, departments: depts });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

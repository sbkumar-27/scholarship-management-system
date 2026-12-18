const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { verifyStudentDocuments } = require('../utils/aiVerify');

const router = express.Router();

// POST /api/students/me/ai-verify
router.post('/me/ai-verify', auth, async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const result = await verifyStudentDocuments(user);

    if (!result.ok) {
      user.verification = {
        ...(user.verification || {}),
        status: 'pending',
      };
      await user.save();

      return res.status(200).json({
        status: 'pending',
        message: 'Sent for manual verification',
      });
    }

    user.verification = {
      ...(user.verification || {}),
      aiChecks: result.aiChecks,
      status: result.status,
    };
    await user.save();

    const notifMessage =
      result.status === 'ai_verified'
        ? 'Your documents were verified'
        : 'Some details need admin review';

    try {
      await Notification.create({
        user: user._id,
        title:
          result.status === 'ai_verified'
            ? 'Documents Verified'
            : 'Verification Flagged',
        message: notifMessage,
        type: result.status === 'ai_verified' ? 'success' : 'warning',
      });
    } catch (notifError) {
      console.error('Failed to create verification notification:', notifError.message);
    }

    return res.status(200).json({
      status: result.status,
      aiChecks: result.aiChecks,
      message: notifMessage,
    });
  } catch (error) {
    console.error('AI verification route error:', error.message);
    return res.status(200).json({
      status: 'pending',
      message: 'Sent for manual verification',
    });
  }
});

module.exports = router;

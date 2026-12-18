const express = require('express');
const User = require('../models/User');
const Application = require('../models/Application');
const Scholarship = require('../models/Scholarship');
const Notification = require('../models/Notification');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(auth, adminOnly);

router.get('/stats', async (_req, res, next) => {
  try {
    const now = new Date();
    const pastDeadlineScholarships = await Scholarship.find({
      deadline: { $lt: now },
    })
      .select('_id')
      .lean();
    const pastScholarshipIds = pastDeadlineScholarships.map((item) => item._id);

    const [pendingStudents, flaggedStudents, applicationsToVerify, readyForDecision] =
      await Promise.all([
        User.countDocuments({ role: 'student', 'verification.status': 'pending' }),
        User.countDocuments({ role: 'student', 'verification.status': 'ai_flagged' }),
        Application.countDocuments({
          status: { $in: ['submitted', 'reverification_required'] },
        }),
        Application.countDocuments({
          status: 'verified',
          scholarship: { $in: pastScholarshipIds },
        }),
      ]);

    return res.json({
      pendingStudents,
      flaggedStudents,
      applicationsToVerify,
      readyForDecision,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/students', async (req, res, next) => {
  try {
    const filter = { role: 'student' };
    if (req.query.status) {
      filter['verification.status'] = req.query.status;
    }

    const students = await User.find(filter)
      .select('-password')
      .sort({ 'verification.updatedAt': -1, createdAt: -1 });

    return res.json({ students });
  } catch (error) {
    return next(error);
  }
});

router.patch('/students/:id/verification', async (req, res, next) => {
  try {
    const { status, remark } = req.body;

    if (!['admin_verified', 'rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be either admin_verified or rejected',
      });
    }

    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const trimmedRemark = remark ? String(remark).trim() : '';
    student.verification.status = status;
    student.verification.adminRemark = trimmedRemark;
    student.verification.updatedAt = new Date();
    await student.save();

    const statusText = status === 'admin_verified' ? 'verified by admin' : 'rejected';
    const remarkSuffix = trimmedRemark ? ` Remark: ${trimmedRemark}` : '';
    await Notification.create({
      user: student._id,
      message: `Your profile verification has been ${statusText}.${remarkSuffix}`,
      link: '/profile',
    });

    return res.json({ student });
  } catch (error) {
    return next(error);
  }
});

router.patch('/students/:id/external/:extId/verify', async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const externalScholarship = student.externalScholarships.id(req.params.extId);
    if (!externalScholarship) {
      return res.status(404).json({ message: 'External scholarship not found' });
    }

    const verified = req.body?.verified !== undefined ? Boolean(req.body.verified) : true;
    externalScholarship.verified = verified;
    await student.save();

    await Notification.create({
      user: student._id,
      message: `Your external scholarship "${externalScholarship.name}" has been ${
        verified ? 'verified' : 'marked unverified'
      }.`,
      link: '/profile',
    });

    return res.json({ student, externalScholarship });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

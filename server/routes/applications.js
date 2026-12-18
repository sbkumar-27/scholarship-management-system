const express = require('express');
const Application = require('../models/Application');
const Scholarship = require('../models/Scholarship');
const Notification = require('../models/Notification');
const { auth, adminOnly, studentOnly } = require('../middleware/auth');
const { MAX_APPROVED } = require('../utils/config');
const { checkEligibility } = require('../utils/eligibility');
const { generateTrackingId } = require('../utils/trackingId');

const router = express.Router();

function formatDeadline(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

router.post('/', auth, studentOnly, async (req, res, next) => {
  try {
    const { scholarshipId } = req.body;
    if (!scholarshipId) {
      return res.status(400).json({ message: 'scholarshipId is required' });
    }

    const scholarship = await Scholarship.findById(scholarshipId);
    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    if (!scholarship.isActive) {
      return res.status(400).json({ message: 'This scholarship is currently inactive' });
    }

    const user = req.user;

    if (!user.onboardingComplete) {
      return res.status(400).json({
        message: 'Complete your profile onboarding and upload required documents before applying',
      });
    }

    if (!['ai_verified', 'admin_verified'].includes(user.verification?.status)) {
      return res.status(400).json({
        message: 'Your profile must be AI verified or Admin verified before you can apply',
      });
    }

    if (new Date() > new Date(scholarship.deadline)) {
      return res.status(400).json({
        message: `The application deadline (${formatDeadline(scholarship.deadline)}) has passed`,
      });
    }

    const eligibility = checkEligibility(user, scholarship);
    if (!eligibility.eligible) {
      const failedDetails = eligibility.reasons
        .filter((reason) => !reason.passed)
        .map((reason) => reason.message)
        .join('; ');
      return res.status(400).json({
        message: `You are not eligible for this scholarship: ${failedDetails}`,
      });
    }

    const existingApplication = await Application.findOne({
      student: user._id,
      scholarship: scholarship._id,
    });
    if (existingApplication) {
      return res.status(400).json({
        message: 'You have already applied for this scholarship',
      });
    }

    const approvedCount = await Application.countDocuments({
      student: user._id,
      status: 'approved',
    });
    if (approvedCount >= MAX_APPROVED) {
      return res.status(400).json({
        message: `You have reached the maximum limit of ${MAX_APPROVED} approved applications`,
      });
    }

    const trackingId = await generateTrackingId();
    const application = await Application.create({
      trackingId,
      student: user._id,
      scholarship: scholarship._id,
      status: 'submitted',
      history: [
        {
          status: 'submitted',
          date: new Date(),
          note: `Application submitted for ${scholarship.name}`,
        },
      ],
    });

    await Notification.create({
      user: user._id,
      message: `Application ${trackingId} submitted for ${scholarship.name}.`,
      link: '/status',
    });

    return res.status(201).json({
      trackingId: application.trackingId,
      application,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', auth, studentOnly, async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('scholarship')
      .sort({ createdAt: -1 });

    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/verify', auth, adminOnly, async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate('scholarship', 'name');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (['approved', 'rejected'].includes(application.status)) {
      return res.status(400).json({
        message: 'Cannot verify an application that already has a final decision',
      });
    }

    const note = req.body?.remark?.trim() || req.body?.note?.trim() || 'Application verified by admin';

    application.status = 'verified';
    if (req.body?.remark !== undefined) {
      application.adminRemark = String(req.body.remark).trim();
    }
    application.history.push({
      status: 'verified',
      date: new Date(),
      note,
    });

    await application.save();

    const scholarshipName = application.scholarship?.name || 'scholarship';
    await Notification.create({
      user: application.student,
      message: `Your application ${application.trackingId} for ${scholarshipName} has been verified.`,
      link: '/status',
    });

    return res.json({ application });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/decision', auth, adminOnly, async (req, res, next) => {
  try {
    const { decision, remark } = req.body;

    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be either approved or rejected' });
    }

    if (!remark || !String(remark).trim()) {
      return res.status(400).json({ message: 'A remark is required for a final decision' });
    }

    const application = await Application.findById(req.params.id).populate('scholarship');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const scholarship = application.scholarship;
    if (!scholarship) {
      return res.status(404).json({ message: 'Associated scholarship not found' });
    }

    if (new Date() <= new Date(scholarship.deadline)) {
      return res.status(400).json({
        message: `Final decisions open after the deadline on ${formatDeadline(scholarship.deadline)}`,
      });
    }

    if (decision === 'approved') {
      const approvedCount = await Application.countDocuments({
        student: application.student,
        status: 'approved',
        _id: { $ne: application._id },
      });
      if (approvedCount >= MAX_APPROVED) {
        return res.status(400).json({
          message: `Student already has the maximum of ${MAX_APPROVED} approved applications`,
        });
      }
    }

    const trimmedRemark = String(remark).trim();
    application.status = decision;
    application.adminRemark = trimmedRemark;
    application.history.push({
      status: decision,
      date: new Date(),
      note: trimmedRemark,
    });

    await application.save();

    await Notification.create({
      user: application.student,
      message: `Your application ${application.trackingId} for ${scholarship.name} has been ${decision}. Remark: ${trimmedRemark}`,
      link: '/status',
    });

    return res.json({ application });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

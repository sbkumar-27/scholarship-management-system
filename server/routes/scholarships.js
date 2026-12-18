const express = require('express');
const Scholarship = require('../models/Scholarship');
const Application = require('../models/Application');
const { auth, adminOnly } = require('../middleware/auth');
const { checkEligibility } = require('../utils/eligibility');
const { priorityScore, isExternallyCovered } = require('../utils/priority');
const { calculateChance } = require('../utils/chance');

const router = express.Router();

const CHANCE_ORDER = { High: 0, Medium: 1, Low: 2 };
const APPLICANT_STATUS_ORDER = {
  reverification_required: 0,
  submitted: 1,
  verified: 2,
  approved: 3,
  rejected: 4,
};

router.get('/', auth, async (req, res, next) => {
  try {
    const tab = req.query.tab === 'eligible' ? 'eligible' : 'all';
    const filter = req.user.role === 'admin' ? {} : { isActive: true };
    const scholarships = await Scholarship.find(filter).sort({ deadline: 1 }).lean();

    const scholarshipIds = scholarships.map((item) => item._id);
    const applications = await Application.find({ scholarship: { $in: scholarshipIds } })
      .populate('student', 'profile')
      .lean();

    const scoresByScholarship = new Map();
    for (const app of applications) {
      const key = String(app.scholarship);
      if (!scoresByScholarship.has(key)) {
        scoresByScholarship.set(key, []);
      }
      if (app.student) {
        scoresByScholarship.get(key).push(priorityScore(app.student));
      }
    }

    const userScore = priorityScore(req.user);

    let results = scholarships.map((scholarship) => {
      const eligibility = checkEligibility(req.user, scholarship);
      const applicantScores = scoresByScholarship.get(String(scholarship._id)) || [];
      const { chance, estimatedRank } = calculateChance(
        userScore,
        applicantScores,
        scholarship.slots
      );

      return {
        ...scholarship,
        eligibility,
        chance,
        estimatedRank,
      };
    });

    if (tab === 'eligible') {
      results = results
        .filter((item) => item.eligibility.eligible)
        .sort((a, b) => {
          const chanceDiff = CHANCE_ORDER[a.chance] - CHANCE_ORDER[b.chance];
          if (chanceDiff !== 0) {
            return chanceDiff;
          }
          return new Date(a.deadline) - new Date(b.deadline);
        });
    }

    return res.json({ scholarships: results });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id).lean();
    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    const applications = await Application.find({ scholarship: scholarship._id })
      .populate('student', 'profile')
      .lean();

    const applicantScores = applications
      .filter((app) => app.student)
      .map((app) => priorityScore(app.student));

    const userScore = priorityScore(req.user);
    const eligibility = checkEligibility(req.user, scholarship);
    const { chance, estimatedRank } = calculateChance(
      userScore,
      applicantScores,
      scholarship.slots
    );

    return res.json({
      scholarship: {
        ...scholarship,
        eligibility,
        chance,
        estimatedRank,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/', auth, adminOnly, async (req, res, next) => {
  try {
    const {
      name,
      provider,
      amount,
      slots,
      deadline,
      description,
      criteria,
      requiredDocs,
      isActive,
    } = req.body;

    if (!name || !provider || amount == null || slots == null || !deadline) {
      return res.status(400).json({
        message: 'Name, provider, amount, slots, and deadline are required',
      });
    }

    const scholarship = await Scholarship.create({
      name,
      provider,
      amount,
      slots,
      deadline,
      description,
      criteria,
      requiredDocs,
      isActive,
    });

    return res.status(201).json({ scholarship });
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', auth, adminOnly, async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'provider',
      'amount',
      'slots',
      'deadline',
      'description',
      'criteria',
      'requiredDocs',
      'isActive',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const scholarship = await Scholarship.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    return res.json({ scholarship });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', auth, adminOnly, async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findByIdAndDelete(req.params.id);
    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    return res.json({ message: 'Scholarship deleted successfully' });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id/applicants', auth, adminOnly, async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id).lean();
    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    const applications = await Application.find({ scholarship: scholarship._id })
      .populate('student', '-password')
      .lean();

    const validApps = applications.filter((app) => app.student);
    const allScores = validApps.map((app) => priorityScore(app.student));

    const applicants = validApps.map((app) => {
      const score = priorityScore(app.student);
      const { estimatedRank } = calculateChance(score, allScores, scholarship.slots);
      const externallyCovered = isExternallyCovered(app.student, scholarship);

      return {
        _id: app._id,
        trackingId: app.trackingId,
        student: {
          _id: app.student._id,
          name: app.student.name,
          email: app.student.email,
          phone: app.student.phone,
          profile: app.student.profile,
          verification: { status: app.student.verification?.status },
          externalScholarships: app.student.externalScholarships || [],
        },
        priorityScore: score,
        estimatedRank,
        externallyCovered,
        status: app.status,
        adminRemark: app.adminRemark,
        history: app.history,
        createdAt: app.createdAt,
        updatedAt: app.updatedAt,
      };
    });

    applicants.sort((a, b) => {
      const statusDiff =
        (APPLICANT_STATUS_ORDER[a.status] ?? 99) - (APPLICANT_STATUS_ORDER[b.status] ?? 99);
      if (statusDiff !== 0) {
        return statusDiff;
      }

      const externalDiff = Number(a.externallyCovered) - Number(b.externallyCovered);
      if (externalDiff !== 0) {
        return externalDiff;
      }

      return b.priorityScore - a.priorityScore;
    });

    return res.json({ applicants });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

const express = require('express');
const User = require('../models/User');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { auth, studentOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

const SECTION_FIELDS = {
  personal: ['dob', 'gender', 'category', 'state', 'address'],
  education: ['college', 'course', 'year', 'cgpa', 'class12Percent'],
  family: ['fatherName', 'motherName', 'occupation', 'annualIncome'],
};

const DOC_FIELDS = [
  { name: 'incomeCertificate', maxCount: 1 },
  { name: 'marksheet', maxCount: 1 },
  { name: 'communityCertificate', maxCount: 1 },
  { name: 'idProof', maxCount: 1 },
];

function hasCompletedOnboardingRequirements(user) {
  const personal = user.profile?.personal || {};
  const education = user.profile?.education || {};
  const family = user.profile?.family || {};

  const hasPersonal = Boolean(personal.dob && personal.gender && personal.category && personal.state);
  const hasEducation = Boolean(
    education.college && education.course && education.year != null && education.cgpa != null
  );
  const hasFamily = Boolean(family.fatherName && family.annualIncome != null);

  const docTypes = new Set((user.documents || []).map((doc) => doc.docType));
  const hasRequiredDocs = docTypes.has('incomeCertificate') && docTypes.has('marksheet');

  return hasPersonal && hasEducation && hasFamily && hasRequiredDocs;
}

router.put('/me/profile', auth, studentOnly, async (req, res, next) => {
  try {
    const { section, data } = req.body;

    if (!['personal', 'education', 'family'].includes(section)) {
      return res.status(400).json({ message: 'Section must be personal, education, or family' });
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return res.status(400).json({ message: 'Profile section data must be an object' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const previousCategory = user.profile?.personal?.category;
    const categoryUpdated =
      section === 'personal' &&
      data.category !== undefined &&
      data.category !== previousCategory;
    const triggersReverification =
      section === 'education' || section === 'family' || categoryUpdated;

    if (!user.profile) {
      user.profile = {};
    }
    if (!user.profile[section]) {
      user.profile[section] = {};
    }

    for (const field of SECTION_FIELDS[section]) {
      if (data[field] !== undefined) {
        user.profile[section][field] = data[field];
      }
    }

    if (hasCompletedOnboardingRequirements(user)) {
      user.onboardingComplete = true;
      if (user.verification.status === 'incomplete') {
        user.verification.status = 'pending';
        user.verification.updatedAt = new Date();
      }
    }

    await user.save();

    if (triggersReverification) {
      const verifiedApps = await Application.find({
        student: user._id,
        status: 'verified',
      }).populate('scholarship', 'name');

      const sectionLabel = categoryUpdated ? 'category' : section;
      for (const app of verifiedApps) {
        app.status = 'reverification_required';
        app.history.push({
          status: 'reverification_required',
          date: new Date(),
          note: `Student updated ${sectionLabel}; application flagged for reverification.`,
        });
        await app.save();

        const scholarshipName = app.scholarship?.name || 'scholarship';
        await Notification.create({
          user: user._id,
          message: `Your application ${app.trackingId} for ${scholarshipName} requires reverification because your ${sectionLabel} details were updated.`,
          link: '/status',
        });
      }
    }

    return res.json({ user });
  } catch (error) {
    return next(error);
  }
});

router.post(
  '/me/documents',
  auth,
  studentOnly,
  upload.fields(DOC_FIELDS),
  async (req, res, next) => {
    try {
      const uploadedFiles = req.files || {};
      const entries = Object.entries(uploadedFiles).filter(
        ([, files]) => Array.isArray(files) && files.length > 0
      );

      if (entries.length === 0) {
        return res.status(400).json({ message: 'Please upload at least one document' });
      }

      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ message: 'Student not found' });
      }

      for (const [docType, files] of entries) {
        const file = files[0];
        const filePath = `/uploads/${file.filename}`;
        const existingIndex = user.documents.findIndex((doc) => doc.docType === docType);

        if (existingIndex >= 0) {
          user.documents[existingIndex].filePath = filePath;
          user.documents[existingIndex].uploadedAt = new Date();
        } else {
          user.documents.push({ docType, filePath, uploadedAt: new Date() });
        }
      }

      if (hasCompletedOnboardingRequirements(user)) {
        user.onboardingComplete = true;
        user.verification.status = 'pending';
        user.verification.updatedAt = new Date();
      }

      await user.save();

      return res.json({
        user,
        documents: user.documents,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.get('/me/external-scholarships', auth, studentOnly, (req, res) => {
  return res.json({ externalScholarships: req.user.externalScholarships || [] });
});

router.post('/me/external-scholarships', auth, studentOnly, async (req, res, next) => {
  try {
    const { name, provider, amount } = req.body;

    if (!name || !provider || amount == null || Number.isNaN(Number(amount)) || Number(amount) < 0) {
      return res.status(400).json({
        message: 'Name, provider, and a valid non-negative amount are required',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }

    user.externalScholarships.push({
      name: String(name).trim(),
      provider: String(provider).trim(),
      amount: Number(amount),
      verified: false,
    });

    await user.save();
    return res.status(201).json({ externalScholarships: user.externalScholarships });
  } catch (error) {
    return next(error);
  }
});

router.delete('/me/external-scholarships/:extId', auth, studentOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const entry = user.externalScholarships.id(req.params.extId);
    if (!entry) {
      return res.status(404).json({ message: 'External scholarship not found' });
    }

    entry.deleteOne();
    await user.save();

    return res.json({ externalScholarships: user.externalScholarships });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

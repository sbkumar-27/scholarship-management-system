require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const User = require('./models/User');
const Scholarship = require('./models/Scholarship');
const Application = require('./models/Application');
const Notification = require('./models/Notification');
const { generateTrackingId } = require('./utils/trackingId');
const { checkEligibility } = require('./utils/eligibility');

const PASSWORD = 'Demo@123';
const DOMAIN = '@akatsuki.test';
const DOCS_DIR = path.join(__dirname, 'demo-docs');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

const NAMES = {
  verified: ['Karthik Raman', 'Priya Sundaram', 'Arun Prakash', 'Lakshmi Narayanan', 'Deepak Selvam', 'Nithya Krishnan'],
  flagged: ['Surya Murugan', 'Kavya Balaji', 'Ashwin Kumar', 'Revathi Shankar', 'Gokul Raj', 'Swetha Anand'],
  decision: ['Hari Prasad', 'Janani Velu', 'Manoj Kannan', 'Pooja Ravi', 'Sathish Babu', 'Divya Mohan'],
  reverify: ['Vikram Senthil', 'Anitha Rajan', 'Bharath Mani', 'Keerthana Siva', 'Rahul Dev', 'Sangeetha Arul'],
};

const daysAgo = (n) => new Date(Date.now() - n * 86400000);

function copyDoc(sourceName, prefix) {
  const ext = path.extname(sourceName);
  const target = `${prefix}-${path.basename(sourceName, ext).replace(/^\d_/, '')}${ext}`;
  fs.copyFileSync(path.join(DOCS_DIR, sourceName), path.join(UPLOADS_DIR, target));
  return `/uploads/${target}`;
}

function buildDocs(prefix, wrongIncome) {
  return [
    { docType: 'incomeCertificate', filePath: copyDoc(wrongIncome ? 'WRONG_income_certificate_MISMATCH.jpg' : '1_income_certificate_MATCH.jpg', prefix), uploadedAt: daysAgo(3) },
    { docType: 'marksheet', filePath: copyDoc('2_marksheet_MATCH.pdf', prefix), uploadedAt: daysAgo(3) },
    { docType: 'communityCertificate', filePath: copyDoc('3_community_certificate.jpg', prefix), uploadedAt: daysAgo(3) },
    { docType: 'idProof', filePath: copyDoc('4_id_proof.jpg', prefix), uploadedAt: daysAgo(3) },
  ];
}

function aiChecks(name, wrongIncome) {
  return [
    { field: 'name', entered: name, found: name, match: true },
    { field: 'annualIncome', entered: '240000', found: wrongIncome ? '480000' : '240000', match: !wrongIncome },
    { field: 'cgpa', entered: '8.4', found: '8.4', match: true },
  ];
}

function studentData(caseName, index, name) {
  const prefix = `demo-${caseName}${index}`;
  const flagged = caseName === 'flagged';
  return {
    name,
    email: `${caseName}${index}${DOMAIN}`,
    phone: `98765${String(43210 + index * 7).slice(-5)}`,
    password: PASSWORD,
    role: 'student',
    profile: {
      personal: { dob: new Date('2006-06-14'), gender: index % 2 === 0 ? 'Female' : 'Male', category: 'OBC', state: 'Tamil Nadu', address: `${10 + index}, Gandhi Street, Tambaram, Chennai` },
      education: { college: 'Demo Institute of Technology', course: 'B.E. CSE', year: 2, cgpa: 8.4, class12Percent: 91.2 },
      family: { fatherName: `${name.split(' ')[1] || 'Raman'} Subramani`, motherName: 'Meena', occupation: 'Private Employee', annualIncome: 240000 },
    },
    documents: buildDocs(prefix, flagged),
    verification: {
      status: flagged ? 'ai_flagged' : 'admin_verified',
      aiChecks: aiChecks(name, flagged),
      adminRemark: flagged ? '' : 'Documents verified.',
      updatedAt: daysAgo(2),
    },
    externalScholarships: [],
    onboardingComplete: true,
  };
}

async function createVerifiedApplication(student, scholarship) {
  const trackingId = await generateTrackingId();
  return Application.create({
    trackingId,
    student: student._id,
    scholarship: scholarship._id,
    status: 'verified',
    history: [
      { status: 'submitted', date: daysAgo(3), note: 'Application submitted.' },
      { status: 'verified', date: daysAgo(1), note: 'Documents and eligibility verified by admin.' },
    ],
  });
}

async function run() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set in server/.env');
  if (!fs.existsSync(DOCS_DIR)) throw new Error('server/demo-docs folder not found');
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Removing old demo accounts...');

  const old = await User.find({ email: new RegExp(`${DOMAIN.replace('.', '\\.')}$`) }).select('_id');
  const oldIds = old.map((u) => u._id);
  await Application.deleteMany({ student: { $in: oldIds } });
  await Notification.deleteMany({ user: { $in: oldIds } });
  await User.deleteMany({ _id: { $in: oldIds } });

  const now = new Date();
  const scholarships = await Scholarship.find({ isActive: true }).sort({ deadline: 1 });
  let pastDeadline = scholarships.find((s) => s.deadline < now);
  const open = scholarships.filter((s) => s.deadline >= now);
  if (!pastDeadline) throw new Error('No past-deadline scholarship found. Run "npm run seed" first.');

  const rows = [];

  for (const caseName of ['verified', 'flagged', 'decision', 'reverify']) {
    for (let i = 1; i <= 6; i += 1) {
      const student = await User.create(studentData(caseName, i, NAMES[caseName][i - 1]));

      if (caseName === 'decision') {
        if (!checkEligibility(student, pastDeadline).eligible) {
          const c = pastDeadline.criteria;
          c.minCgpa = Math.min(c.minCgpa || 0, 8.4);
          if (c.maxIncome && c.maxIncome < 240000) c.maxIncome = 240000;
          if (c.categories.length && !c.categories.includes('OBC')) c.categories.push('OBC');
          if (c.genders.length) c.genders = [];
          if (c.states.length && !c.states.includes('Tamil Nadu')) c.states.push('Tamil Nadu');
          if (c.courses.length && !c.courses.includes('B.E. CSE')) c.courses.push('B.E. CSE');
          await pastDeadline.save();
          pastDeadline = await Scholarship.findById(pastDeadline._id);
        }
        const app = await createVerifiedApplication(student, pastDeadline);
        rows.push([student.email, 'C: admin approves/rejects', `${app.trackingId} on "${pastDeadline.name}" (deadline passed)`]);
      } else if (caseName === 'reverify') {
        const target = open.find((s) => checkEligibility(student, s).eligible);
        if (target) {
          const app = await createVerifiedApplication(student, target);
          rows.push([student.email, 'D: edit CGPA to trigger re-verification', `${app.trackingId} on "${target.name}"`]);
        } else {
          rows.push([student.email, 'D: edit CGPA to trigger re-verification', 'no eligible open scholarship found']);
        }
      } else if (caseName === 'flagged') {
        rows.push([student.email, 'B: AI-flagged (income mismatch)', 'admin verifies or rejects']);
      } else {
        rows.push([student.email, 'A: verified, ready to apply', 'log in and apply live']);
      }

      await Notification.create({
        user: student._id,
        message: caseName === 'flagged'
          ? 'Some details did not match your documents. An admin will review them.'
          : 'Your profile was verified. You can now apply for scholarships.',
        link: caseName === 'flagged' ? '/profile' : '/scholarships',
      });
    }
  }

  const table = [
    '# Demo accounts',
    '',
    `Password for all: \`${PASSWORD}\``,
    'Admin: `admin@patrata.in` / `admin123`',
    '',
    '| Email | Case | Details |',
    '|---|---|---|',
    ...rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} |`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(__dirname, 'DEMO_ACCOUNTS.md'), table);

  console.log(`\nCreated ${rows.length} demo accounts. Password for all: ${PASSWORD}\n`);
  console.table(rows.map((r) => ({ email: r[0], case: r[1], details: r[2] })));
  console.log('\nSaved to server/DEMO_ACCOUNTS.md');
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Demo seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});

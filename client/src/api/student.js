import {
  INITIAL_APPLICATIONS,
  INITIAL_DEMO_USER,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCHOLARSHIPS,
} from '../data/mockStudent';
import { formatINR, getDaysLeft } from '../utils/format';

const STORAGE_KEY = 'patrata_student_mock_v1';
const STATE_EVENT = 'patrata:student-state-changed';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function delay(ms = 220) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function emitStateChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STATE_EVENT));
  }
}

export function subscribeStudentState(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(STATE_EVENT, callback);
  return () => window.removeEventListener(STATE_EVENT, callback);
}

function buildDefaultState() {
  return {
    token: 'mock-jwt-patrata-student',
    user: clone(INITIAL_DEMO_USER),
    scholarships: clone(INITIAL_SCHOLARSHIPS),
    applications: clone(INITIAL_APPLICATIONS),
    notifications: clone(INITIAL_NOTIFICATIONS),
    registeredAccounts: {},
    nextTrackingSeq: 43,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = buildDefaultState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return buildDefaultState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in mock mode
  }
  emitStateChanged();
}

function evaluateScholarship(scholarship, user) {
  const personal = user?.profile?.personal || {};
  const education = user?.profile?.education || {};
  const family = user?.profile?.family || {};
  const criteria = scholarship.criteria || {};
  const reasons = [];

  if (criteria.states && criteria.states.length > 0) {
    const passed = criteria.states.includes(personal.state);
    reasons.push({
      criterion: 'State of Domicile',
      passed,
      message: passed
        ? `Domicile state (${personal.state}) matches required ${criteria.states.join(', ')}.`
        : `Requires domicile in ${criteria.states.join(', ')} (profile has ${personal.state || 'not set'}).`,
    });
  }

  if (criteria.genders && criteria.genders.length > 0) {
    const passed = criteria.genders.includes(personal.gender);
    reasons.push({
      criterion: 'Gender',
      passed,
      message: passed
        ? `Gender (${personal.gender}) meets scheme requirement.`
        : `Restricted to ${criteria.genders.join(', ')} applicants.`,
    });
  }

  if (criteria.categories && criteria.categories.length > 0) {
    const passed = criteria.categories.includes(personal.category);
    reasons.push({
      criterion: 'Category',
      passed,
      message: passed
        ? `Category (${personal.category}) is eligible.`
        : `Open to ${criteria.categories.join(', ')} categories (profile has ${personal.category || 'not set'}).`,
    });
  }

  if (criteria.maxIncome != null) {
    const income = Number(family.annualIncome);
    const passed = !Number.isNaN(income) && family.annualIncome !== '' && income <= criteria.maxIncome;
    reasons.push({
      criterion: 'Annual Family Income',
      passed,
      message: passed
        ? `Annual income (${formatINR(income)}) is within the ${formatINR(criteria.maxIncome)} limit.`
        : `Annual income must be at or below ${formatINR(criteria.maxIncome)} (entered ${
            family.annualIncome !== '' && !Number.isNaN(income) ? formatINR(income) : 'not set'
          }).`,
    });
  }

  if (criteria.minClass12 != null) {
    const marks = Number(education.class12Percent);
    const passed = !Number.isNaN(marks) && education.class12Percent !== '' && marks >= criteria.minClass12;
    reasons.push({
      criterion: 'Class 12 Percentage',
      passed,
      message: passed
        ? `Class 12 score (${marks}%) meets the ${criteria.minClass12}% minimum.`
        : `Requires at least ${criteria.minClass12}% in Class 12 (entered ${
            education.class12Percent !== '' && !Number.isNaN(marks) ? `${marks}%` : 'not set'
          }).`,
    });
  }

  if (criteria.minCgpa != null) {
    const cgpa = Number(education.cgpa);
    const passed = !Number.isNaN(cgpa) && education.cgpa !== '' && cgpa >= criteria.minCgpa;
    reasons.push({
      criterion: 'Current CGPA',
      passed,
      message: passed
        ? `CGPA (${cgpa}) meets the ${criteria.minCgpa} minimum.`
        : `Requires CGPA of ${criteria.minCgpa} or above (entered ${
            education.cgpa !== '' && !Number.isNaN(cgpa) ? cgpa : 'not set'
          }).`,
    });
  }

  if (criteria.courseKeywords && criteria.courseKeywords.length > 0) {
    const course = (education.course || '').toLowerCase();
    const passed = criteria.courseKeywords.some((kw) => course.includes(kw.toLowerCase()));
    reasons.push({
      criterion: 'Course Stream',
      passed,
      message: passed
        ? `Course (${education.course}) qualifies under technical/eligible streams.`
        : `Requires enrolment in ${criteria.courseKeywords.join(' / ')} programmes.`,
    });
  }

  const eligible = reasons.every((r) => r.passed);

  // Rank & chance calculation based on marks and family income
  const cgpaVal = Number(education.cgpa) || 0;
  const class12Val = Number(education.class12Percent) || 0;
  const incomeVal = Number(family.annualIncome) || 500000;
  const meritScore = cgpaVal * 6 + class12Val * 0.4 + Math.max(0, (500000 - incomeVal) / 25000);

  let chance = 'Low';
  if (!eligible) {
    chance = 'Low';
  } else if (meritScore >= 92) {
    chance = 'High';
  } else if (meritScore >= 76) {
    chance = 'Medium';
  }

  const slotFactor = Math.max(1, scholarship.slots || 5);
  const rawRank = Math.max(
    1,
    Math.round(((110 - Math.min(108, meritScore)) / 12) + (slotFactor <= 5 ? 1 : 2))
  );

  return {
    ...clone(scholarship),
    eligibility: {
      eligible,
      reasons,
    },
    chance,
    estimatedRank: eligible ? rawRank : rawRank + slotFactor + 6,
  };
}

const CHANCE_ORDER = { High: 0, Medium: 1, Low: 2 };

// POST /auth/register
export async function register({ name, email, phone, password, role = 'student' }) {
  await delay(300);
  const state = loadState();
  const normalizedEmail = email.trim().toLowerCase();

  const newUser = {
    _id: `stu_${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    role,
    onboardingComplete: false,
    profile: {
      personal: { dob: '', gender: '', category: '', state: 'Tamil Nadu', address: '' },
      education: { college: '', course: '', year: '', cgpa: '', class12Percent: '' },
      family: { fatherName: '', motherName: '', occupation: '', annualIncome: '' },
    },
    documents: [],
    verification: {
      status: 'incomplete',
      aiChecks: [],
      adminRemark: '',
    },
    externalScholarships: [],
  };

  const token = `mock-jwt-${Date.now()}`;
  state.token = token;
  state.user = clone(newUser);
  state.applications = [];
  state.notifications = [
    {
      _id: `notif_${Date.now()}`,
      message: 'Account created. Complete onboarding to verify your profile and unlock applications.',
      read: false,
      link: '/onboarding',
      createdAt: new Date().toISOString(),
    },
  ];
  state.registeredAccounts[normalizedEmail] = {
    password,
    user: clone(newUser),
  };
  saveState(state);
  return { token, user: clone(state.user) };
}

// POST /auth/login
export async function login({ email, password }) {
  await delay(260);
  const state = loadState();
  const normalizedEmail = email.trim().toLowerCase();

  if (state.registeredAccounts && state.registeredAccounts[normalizedEmail]) {
    const account = state.registeredAccounts[normalizedEmail];
    if (account.password !== password) {
      throw new Error('Invalid email or password.');
    }
    state.token = `mock-jwt-${Date.now()}`;
    state.user = clone(account.user);
    saveState(state);
    return { token: state.token, user: clone(state.user) };
  }

  // Default seeded student demo login
  const fresh = buildDefaultState();
  if (normalizedEmail === INITIAL_DEMO_USER.email.toLowerCase() && state.user?.email === INITIAL_DEMO_USER.email) {
    state.token = `mock-jwt-${Date.now()}`;
    saveState(state);
    return { token: state.token, user: clone(state.user) };
  }

  state.token = `mock-jwt-${Date.now()}`;
  state.user = clone(fresh.user);
  state.applications = clone(fresh.applications);
  state.notifications = clone(fresh.notifications);
  saveState(state);
  return { token: state.token, user: clone(state.user) };
}

export async function logout() {
  await delay(100);
  const fresh = buildDefaultState();
  saveState(fresh);
}

// GET /auth/me
export async function getMe() {
  await delay(180);
  const state = loadState();
  return clone(state.user);
}

// PUT /users/me
export async function updateAccount({ name, phone }) {
  await delay(220);
  const state = loadState();
  state.user.name = name.trim();
  state.user.phone = phone.trim();
  if (state.registeredAccounts?.[state.user.email]) {
    state.registeredAccounts[state.user.email].user = clone(state.user);
  }
  saveState(state);
  return clone(state.user);
}

// PUT /students/me/profile
export async function updateProfile({ section, data }) {
  await delay(250);
  const state = loadState();
  const prevCategory = state.user.profile?.personal?.category;
  state.user.profile[section] = {
    ...state.user.profile[section],
    ...data,
  };

  const categoryChanged = section === 'personal' && data.category && data.category !== prevCategory;
  const triggersReverification = section === 'education' || section === 'family' || categoryChanged;

  if (triggersReverification) {
    let affectedCount = 0;
    const now = new Date().toISOString();
    state.applications = state.applications.map((app) => {
      if (app.status === 'verified') {
        affectedCount += 1;
        return {
          ...app,
          status: 'reverification_required',
          history: [
            ...(app.history || []),
            {
              status: 'reverification_required',
              date: now,
              note: 'Profile details updated by student; sent for admin re-verification.',
            },
          ],
        };
      }
      return app;
    });

    if (affectedCount > 0) {
      state.notifications.unshift({
        _id: `notif_${Date.now()}`,
        message: `${affectedCount} verified application(s) moved to re-verification after your profile update.`,
        read: false,
        link: '/status',
        createdAt: now,
      });
    }
  }

  if (state.registeredAccounts?.[state.user.email]) {
    state.registeredAccounts[state.user.email].user = clone(state.user);
  }
  saveState(state);
  return clone(state.user);
}

// POST /students/me/documents
export async function uploadDocument({ docType, file }) {
  await delay(240);
  const state = loadState();
  const fileName = file?.name || `${docType}.pdf`;
  const fileSize = file?.size || 245760;
  const entry = {
    docType,
    filePath: `/uploads/${docType}_${fileName.replace(/\s+/g, '_')}`,
    fileName,
    fileSize,
    uploadedAt: new Date().toISOString(),
  };

  const idx = state.user.documents.findIndex((d) => d.docType === docType);
  if (idx >= 0) {
    state.user.documents[idx] = entry;
  } else {
    state.user.documents.push(entry);
  }

  if (state.registeredAccounts?.[state.user.email]) {
    state.registeredAccounts[state.user.email].user = clone(state.user);
  }
  saveState(state);
  return clone(state.user);
}

// POST /students/me/ai-verify
export async function aiVerify() {
  await delay(1100);
  const state = loadState();
  const user = state.user;
  const docs = user.documents || [];
  const hasFlagKeyword = docs.some((d) => /mismatch|flag/i.test(d.fileName || d.filePath || ''));

  const incomeNum = Number(user.profile?.family?.annualIncome || 0);
  const checks = [
    {
      field: 'Student Name',
      entered: user.name || '—',
      found: user.name || '—',
      match: Boolean(user.name),
    },
    {
      field: 'Annual Family Income',
      entered: formatINR(incomeNum),
      found: hasFlagKeyword ? formatINR(incomeNum + 120000) : formatINR(incomeNum),
      match: !hasFlagKeyword,
    },
    {
      field: 'Category',
      entered: user.profile?.personal?.category || '—',
      found: user.profile?.personal?.category || '—',
      match: Boolean(user.profile?.personal?.category),
    },
    {
      field: 'Class 12 Percentage',
      entered: `${user.profile?.education?.class12Percent || '—'}%`,
      found: `${user.profile?.education?.class12Percent || '—'}%`,
      match: Boolean(user.profile?.education?.class12Percent),
    },
  ];

  const allMatch = checks.every((c) => c.match);
  const status = allMatch ? 'ai_verified' : 'ai_flagged';
  const message = allMatch
    ? "You're all set"
    : "Some details didn't match. An admin will review them.";

  user.onboardingComplete = true;
  user.verification = {
    status,
    aiChecks: checks,
    adminRemark: allMatch
      ? 'Automated document check passed across all uploaded certificates.'
      : 'Income figure mismatch detected against uploaded certificate. Queued for manual admin check.',
  };

  state.notifications.unshift({
    _id: `notif_${Date.now()}`,
    message: allMatch
      ? 'Onboarding complete. Your profile passed automated document verification.'
      : 'Onboarding complete. One document detail was flagged for admin review.',
    read: false,
    link: '/profile',
    createdAt: new Date().toISOString(),
  });

  if (state.registeredAccounts?.[user.email]) {
    state.registeredAccounts[user.email].user = clone(user);
  }
  saveState(state);
  return { status, checks, message };
}

// GET /students/me/external-scholarships
export async function getExternalScholarships() {
  await delay(180);
  const state = loadState();
  return clone(state.user.externalScholarships || []);
}

// POST /students/me/external-scholarships
export async function addExternalScholarship({ name, provider, amount }) {
  await delay(220);
  const state = loadState();
  const item = {
    _id: `ext_${Date.now()}`,
    name: name.trim(),
    provider: provider.trim(),
    amount: Number(amount),
    verified: false,
  };
  state.user.externalScholarships = [...(state.user.externalScholarships || []), item];
  if (state.registeredAccounts?.[state.user.email]) {
    state.registeredAccounts[state.user.email].user = clone(state.user);
  }
  saveState(state);
  return clone(item);
}

// DELETE /students/me/external-scholarships/:id
export async function deleteExternalScholarship(id) {
  await delay(200);
  const state = loadState();
  state.user.externalScholarships = (state.user.externalScholarships || []).filter(
    (item) => item._id !== id
  );
  if (state.registeredAccounts?.[state.user.email]) {
    state.registeredAccounts[state.user.email].user = clone(state.user);
  }
  saveState(state);
  return clone(state.user.externalScholarships);
}

// GET /scholarships?tab=eligible|all
export async function getScholarships(tab = 'eligible') {
  await delay(220);
  const state = loadState();
  const evaluated = state.scholarships.map((sch) => evaluateScholarship(sch, state.user));

  if (tab === 'eligible') {
    return evaluated
      .filter((s) => s.eligibility.eligible)
      .sort((a, b) => {
        const chanceDiff = (CHANCE_ORDER[a.chance] ?? 2) - (CHANCE_ORDER[b.chance] ?? 2);
        if (chanceDiff !== 0) return chanceDiff;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      });
  }

  return evaluated;
}

// GET /scholarships/:id
export async function getScholarshipById(id) {
  await delay(200);
  const state = loadState();
  const found = state.scholarships.find((s) => s._id === id);
  if (!found) {
    throw new Error('Scholarship not found.');
  }
  return evaluateScholarship(found, state.user);
}

// GET /applications/me
export async function getMyApplications() {
  await delay(220);
  const state = loadState();
  return state.applications
    .map((app) => {
      const sch = state.scholarships.find((s) => s._id === app.scholarshipId);
      return {
        ...clone(app),
        scholarship: sch ? evaluateScholarship(sch, state.user) : null,
      };
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// POST /applications
export async function applyToScholarship({ scholarshipId }) {
  await delay(300);
  const state = loadState();
  const rawScholarship = state.scholarships.find((s) => s._id === scholarshipId);
  if (!rawScholarship) {
    throw new Error('Scholarship not found.');
  }

  const scholarship = evaluateScholarship(rawScholarship, state.user);
  const existing = state.applications.find((a) => a.scholarshipId === scholarshipId);
  if (existing) {
    throw new Error(`Already applied (${existing.trackingId}).`);
  }

  const approvedCount = state.applications.filter((a) => a.status === 'approved').length;
  if (approvedCount >= 2) {
    throw new Error('You have already reached the maximum limit of 2 approved scholarships.');
  }

  const isVerified = ['ai_verified', 'admin_verified'].includes(state.user.verification?.status);
  if (!isVerified) {
    throw new Error('Your profile must be verified before applying.');
  }

  if (getDaysLeft(scholarship.deadline) < 0) {
    throw new Error('The application deadline has passed.');
  }

  if (!scholarship.eligibility.eligible) {
    throw new Error('You are not eligible for this scholarship.');
  }

  const seq = String(state.nextTrackingSeq || 43).padStart(5, '0');
  state.nextTrackingSeq = (state.nextTrackingSeq || 43) + 1;
  const trackingId = `PAT-2026-${seq}`;
  const now = new Date().toISOString();

  const newApp = {
    _id: `app_${Date.now()}`,
    trackingId,
    scholarshipId,
    status: 'submitted',
    adminRemark: '',
    createdAt: now,
    history: [
      {
        status: 'submitted',
        date: now,
        note: 'Application submitted by student.',
      },
    ],
  };

  state.applications.unshift(newApp);
  state.notifications.unshift({
    _id: `notif_${Date.now()}`,
    message: `Application ${trackingId} submitted for ${scholarship.name}.`,
    read: false,
    link: '/status',
    createdAt: now,
  });

  saveState(state);
  return {
    trackingId,
    application: {
      ...clone(newApp),
      scholarship,
    },
  };
}

// GET /notifications
export async function getNotifications() {
  await delay(150);
  const state = loadState();
  return clone(state.notifications).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

// PATCH /notifications/:id/read
export async function markNotificationRead(id) {
  await delay(120);
  const state = loadState();
  let updated = null;
  state.notifications = state.notifications.map((n) => {
    if (n._id === id) {
      updated = { ...n, read: true };
      return updated;
    }
    return n;
  });
  saveState(state);
  return clone(updated);
}

import {
  INITIAL_ADMIN_USER,
  INITIAL_APPLICATIONS_BY_SCHOLARSHIP,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCHOLARSHIPS,
  INITIAL_STUDENTS,
} from '../data/mockAdmin';

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));

const ADMIN_TOKEN_KEY = 'patrata_admin_token';
const ADMIN_USER_KEY = 'patrata_admin_user';

let currentAdmin = (() => {
  try {
    const saved = localStorage.getItem(ADMIN_USER_KEY);
    return saved ? JSON.parse(saved) : clone(INITIAL_ADMIN_USER);
  } catch {
    return clone(INITIAL_ADMIN_USER);
  }
})();

let studentsStore = clone(INITIAL_STUDENTS);
let scholarshipsStore = clone(INITIAL_SCHOLARSHIPS);
let applicationsByScholarship = clone(INITIAL_APPLICATIONS_BY_SCHOLARSHIP);
let notificationsStore = clone(INITIAL_NOTIFICATIONS);

const formatNowTimestamp = () => {
  const d = new Date();
  const date = d.toISOString().split('T')[0];
  const time = d.toTimeString().slice(0, 5);
  return `${date} ${time}`;
};

const isDeadlinePassed = (deadline) => {
  const end = new Date(`${deadline}T23:59:59`);
  return end.getTime() < Date.now();
};

export function getStoredAdminUser() {
  return clone(currentAdmin);
}

export function logoutAdmin() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

// POST /auth/login -> { token, user }
export async function loginAdmin({ email, password }) {
  await delay(250);
  if (!email || !password) {
    throw new Error('Email and password are required.');
  }
  const token = 'mock-admin-jwt-token';
  if (email.trim().toLowerCase() !== currentAdmin.email.toLowerCase()) {
    currentAdmin = {
      ...currentAdmin,
      email: email.trim(),
    };
  }
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(currentAdmin));
  return { token, user: clone(currentAdmin) };
}

// POST /auth/register -> { token, user }
export async function registerAdmin({ name, email, phone, designation, password }) {
  await delay(280);
  if (!name || !email || !phone || !password) {
    throw new Error('Please fill in all required fields.');
  }
  const token = 'mock-admin-jwt-token';
  currentAdmin = {
    _id: `adm_${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    designation: designation?.trim() || 'Scholarship Officer',
    address: 'State Scholarship Directorate',
    role: 'admin',
  };
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(currentAdmin));
  return { token, user: clone(currentAdmin) };
}

// GET /admin/stats -> { pendingStudents, flaggedStudents, applicationsToVerify, readyForDecision }
export async function getAdminStats() {
  await delay(180);
  const pendingStudents = studentsStore.filter(
    (s) => s.verification.status === 'pending'
  ).length;
  const flaggedStudents = studentsStore.filter(
    (s) => s.verification.status === 'ai_flagged'
  ).length;

  let applicationsToVerify = 0;
  let readyForDecision = 0;

  scholarshipsStore.forEach((sch) => {
    const apps = applicationsByScholarship[sch._id] || [];
    const passed = isDeadlinePassed(sch.deadline);
    apps.forEach((item) => {
      if (['submitted', 'under_review', 'reverification_required'].includes(item.application.status)) {
        applicationsToVerify += 1;
      }
      if (passed && item.application.status === 'verified') {
        readyForDecision += 1;
      }
    });
  });

  return {
    pendingStudents,
    flaggedStudents,
    applicationsToVerify,
    readyForDecision,
  };
}

// GET /admin/students?status=pending|ai_flagged|admin_verified|rejected
export async function getAdminStudents(status) {
  await delay(200);
  const list = status
    ? studentsStore.filter((s) => s.verification.status === status)
    : studentsStore;
  return clone(list);
}

// Helper for Home "Needs attention" table
export async function getAttentionStudents() {
  await delay(180);
  const attention = studentsStore.filter(
    (s) =>
      s.reverificationRequested ||
      s.verification.status === 'ai_flagged' ||
      s.verification.status === 'pending'
  );
  attention.sort((a, b) => {
    const score = (s) => {
      if (s.reverificationRequested && s.verification.status === 'ai_flagged') return 0;
      if (s.reverificationRequested) return 1;
      if (s.verification.status === 'ai_flagged') return 2;
      return 3;
    };
    return score(a) - score(b);
  });
  return clone(attention);
}

// PATCH /admin/students/:id/verification { status: "admin_verified"|"rejected", remark }
export async function updateStudentVerification(studentId, { status, remark }) {
  await delay(220);
  const idx = studentsStore.findIndex((s) => s._id === studentId);
  if (idx === -1) throw new Error('Student not found.');
  if (status === 'rejected' && !remark?.trim()) {
    throw new Error('A remark is required when rejecting a student.');
  }

  studentsStore[idx] = {
    ...studentsStore[idx],
    reverificationRequested: false,
    verification: {
      ...studentsStore[idx].verification,
      status,
      adminRemark: remark?.trim() || studentsStore[idx].verification.adminRemark || '',
      updatedAt: new Date().toISOString().split('T')[0],
    },
  };

  return clone(studentsStore[idx]);
}

// PATCH /admin/students/:id/external/:extId/verify
export async function verifyExternalScholarship(studentId, extId) {
  await delay(180);
  const student = studentsStore.find((s) => s._id === studentId);
  if (!student) throw new Error('Student not found.');

  student.externalScholarships = student.externalScholarships.map((ext) =>
    ext._id === extId ? { ...ext, verified: true } : ext
  );

  return clone(student);
}

// GET /scholarships
export async function getScholarships() {
  await delay(200);
  const list = scholarshipsStore.map((sch) => ({
    ...sch,
    applicantsCount: (applicationsByScholarship[sch._id] || []).length,
  }));
  return clone(list);
}

// GET /scholarships/:id
export async function getScholarshipById(id) {
  await delay(180);
  const sch = scholarshipsStore.find((s) => s._id === id);
  if (!sch) throw new Error('Scholarship not found.');
  return clone({
    ...sch,
    applicantsCount: (applicationsByScholarship[sch._id] || []).length,
  });
}

// POST /scholarships
export async function createScholarship(payload) {
  await delay(240);
  const created = {
    _id: `sch_${Date.now()}`,
    ...payload,
    amount: Number(payload.amount),
    slots: Number(payload.slots),
    criteria: {
      ...payload.criteria,
      minCgpa: Number(payload.criteria?.minCgpa || 0),
      maxIncome: Number(payload.criteria?.maxIncome || 0),
    },
    applicantsCount: 0,
  };
  scholarshipsStore = [created, ...scholarshipsStore];
  applicationsByScholarship[created._id] = [];
  return clone(created);
}

// PUT /scholarships/:id
export async function updateScholarship(id, payload) {
  await delay(220);
  const idx = scholarshipsStore.findIndex((s) => s._id === id);
  if (idx === -1) throw new Error('Scholarship not found.');
  scholarshipsStore[idx] = {
    ...scholarshipsStore[idx],
    ...payload,
    amount: Number(payload.amount),
    slots: Number(payload.slots),
    criteria: {
      ...payload.criteria,
      minCgpa: Number(payload.criteria?.minCgpa || 0),
      maxIncome: Number(payload.criteria?.maxIncome || 0),
    },
  };
  return clone(scholarshipsStore[idx]);
}

// DELETE /scholarships/:id
export async function deleteScholarship(id) {
  await delay(200);
  scholarshipsStore = scholarshipsStore.filter((s) => s._id !== id);
  delete applicationsByScholarship[id];
  return { success: true };
}

// GET /scholarships/:id/applicants
export async function getScholarshipApplicants(scholarshipId) {
  await delay(220);
  const entries = applicationsByScholarship[scholarshipId] || [];

  const hydrated = entries.map((entry) => {
    const stu = studentsStore.find((s) => s._id === entry.studentId);
    const hasVerifiedExternal = (stu?.externalScholarships || []).some((e) => e.verified);
    return {
      application: clone(entry.application),
      student: {
        _id: stu?._id || entry.studentId,
        name: stu?.name || 'Unknown Student',
        email: stu?.email || '',
        phone: stu?.phone || '',
        college: stu?.profile?.education?.college || '',
        course: stu?.profile?.education?.course || '',
        yearOfStudy: stu?.profile?.education?.yearOfStudy || '',
        cgpa: stu?.profile?.education?.cgpa ?? 0,
        annualIncome: stu?.profile?.family?.annualIncome ?? 0,
        category: stu?.profile?.personal?.category || '',
        state: stu?.profile?.personal?.state || '',
      },
      priorityScore: entry.priorityScore,
      estimatedRank: entry.estimatedRank,
      externallyCovered: Boolean(entry.externallyCovered || hasVerifiedExternal),
    };
  });

  // Pin reverification_required at top, otherwise sort by estimatedRank / priorityScore desc
  hydrated.sort((a, b) => {
    const aPin = a.application.status === 'reverification_required' ? 0 : 1;
    const bPin = b.application.status === 'reverification_required' ? 0 : 1;
    if (aPin !== bPin) return aPin - bPin;
    return a.estimatedRank - b.estimatedRank;
  });

  return hydrated;
}

// PATCH /applications/:id/verify
export async function verifyApplication(applicationId) {
  await delay(200);
  for (const schId of Object.keys(applicationsByScholarship)) {
    const list = applicationsByScholarship[schId];
    const target = list.find((item) => item.application._id === applicationId);
    if (target) {
      target.application.status = 'verified';
      target.application.history.push({
        status: 'verified',
        remark: 'Application and documents verified by admin',
        timestamp: formatNowTimestamp(),
        actor: currentAdmin.name,
      });
      return clone(target.application);
    }
  }
  throw new Error('Application not found.');
}

// PATCH /applications/:id/decision { decision: "approved"|"rejected", remark }
export async function decideApplication(applicationId, { decision, remark }) {
  await delay(220);
  if (!remark?.trim()) {
    throw new Error('A remark is required for final decisions.');
  }
  for (const schId of Object.keys(applicationsByScholarship)) {
    const list = applicationsByScholarship[schId];
    const target = list.find((item) => item.application._id === applicationId);
    if (target) {
      target.application.status = decision;
      target.application.history.push({
        status: decision,
        remark: remark.trim(),
        timestamp: formatNowTimestamp(),
        actor: currentAdmin.name,
      });
      return clone(target.application);
    }
  }
  throw new Error('Application not found.');
}

// GET /notifications
export async function getNotifications() {
  await delay(140);
  return clone(notificationsStore);
}

// PATCH /notifications/:id/read
export async function markNotificationRead(notificationId) {
  await delay(120);
  notificationsStore = notificationsStore.map((n) =>
    n._id === notificationId ? { ...n, read: true } : n
  );
  return clone(notificationsStore.find((n) => n._id === notificationId));
}

// PUT /users/me { name, phone, designation, address }
export async function updateCurrentAdmin({ name, phone, designation, address }) {
  await delay(220);
  currentAdmin = {
    ...currentAdmin,
    name: name?.trim() || currentAdmin.name,
    phone: phone?.trim() || currentAdmin.phone,
    designation: designation?.trim() || currentAdmin.designation,
    address: address?.trim() || currentAdmin.address,
  };
  localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(currentAdmin));
  return clone(currentAdmin);
}

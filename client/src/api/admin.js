import api, {
  clearStoredAuth,
  getStoredUser,
  setStoredAuth,
  updateStoredUser,
} from './client';

export function getStoredAdminUser() {
  return getStoredUser();
}

export function logoutAdmin() {
  clearStoredAuth();
}

// POST /auth/login -> { token, user }
export async function loginAdmin({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  setStoredAuth({ token: data.token, user: data.user });
  return data;
}

// POST /auth/register -> { token, user }
export async function registerAdmin({ name, email, phone, designation, password, inviteCode }) {
  const { data } = await api.post('/auth/register', {
    name,
    email,
    phone,
    designation,
    password,
    inviteCode,
    role: 'admin',
  });
  setStoredAuth({ token: data.token, user: data.user });
  return data;
}

// GET /admin/stats -> { pendingStudents, flaggedStudents, applicationsToVerify, readyForDecision }
export async function getAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

// GET /admin/students?status=pending|ai_flagged|admin_verified|rejected
export async function getAdminStudents(status) {
  const { data } = await api.get('/admin/students', {
    params: status ? { status } : {},
  });
  return data.students || [];
}

// Helper for Home "Needs attention" table
export async function getAttentionStudents() {
  const students = await getAdminStudents();
  const attention = students.filter(
    (s) =>
      s.verification?.status === 'ai_flagged' ||
      s.verification?.status === 'pending'
  );
  attention.sort((a, b) => {
    const score = (s) => (s.verification?.status === 'ai_flagged' ? 0 : 1);
    return score(a) - score(b);
  });
  return attention;
}

// PATCH /admin/students/:id/verification { status: "admin_verified"|"rejected", remark }
export async function updateStudentVerification(studentId, { status, remark }) {
  const { data } = await api.patch(`/admin/students/${studentId}/verification`, {
    status,
    remark,
  });
  return data.student;
}

// PATCH /admin/students/:id/external/:extId/verify
export async function verifyExternalScholarship(studentId, extId) {
  const { data } = await api.patch(
    `/admin/students/${studentId}/external/${extId}/verify`,
    { verified: true }
  );
  return data.student;
}

// GET /scholarships
export async function getScholarships() {
  const { data } = await api.get('/scholarships');
  return data.scholarships || [];
}

// GET /scholarships/:id
export async function getScholarshipById(id) {
  const { data } = await api.get(`/scholarships/${id}`);
  return data.scholarship;
}

// POST /scholarships
export async function createScholarship(payload) {
  const { data } = await api.post('/scholarships', {
    ...payload,
    amount: Number(payload.amount),
    slots: Number(payload.slots),
    criteria: {
      ...payload.criteria,
      minCgpa: payload.criteria?.minCgpa ? Number(payload.criteria.minCgpa) : undefined,
      maxIncome: payload.criteria?.maxIncome ? Number(payload.criteria.maxIncome) : undefined,
    },
  });
  return data.scholarship;
}

// PUT /scholarships/:id
export async function updateScholarship(id, payload) {
  const { data } = await api.put(`/scholarships/${id}`, {
    ...payload,
    amount: Number(payload.amount),
    slots: Number(payload.slots),
    criteria: {
      ...payload.criteria,
      minCgpa: payload.criteria?.minCgpa ? Number(payload.criteria.minCgpa) : undefined,
      maxIncome: payload.criteria?.maxIncome ? Number(payload.criteria.maxIncome) : undefined,
    },
  });
  return data.scholarship;
}

// DELETE /scholarships/:id
export async function deleteScholarship(id) {
  const { data } = await api.delete(`/scholarships/${id}`);
  return data;
}

// GET /scholarships/:id/applicants
export async function getScholarshipApplicants(scholarshipId) {
  const { data } = await api.get(`/scholarships/${scholarshipId}/applicants`);
  const list = data.applicants || [];

  return list.map((item) => ({
    application: {
      _id: item._id,
      trackingId: item.trackingId,
      status: item.status,
      adminRemark: item.adminRemark,
      history: (item.history || []).map((h) => ({
        status: h.status,
        remark: h.note || h.remark || '',
        timestamp: h.date || h.timestamp,
        actor: h.actor || 'System',
      })),
    },
    student: {
      _id: item.student?._id,
      name: item.student?.name || 'Unknown Student',
      email: item.student?.email || '',
      phone: item.student?.phone || '',
      college: item.student?.profile?.education?.college || '-',
      course: item.student?.profile?.education?.course || '-',
      cgpa: item.student?.profile?.education?.cgpa ?? 0,
      annualIncome: item.student?.profile?.family?.annualIncome ?? 0,
      category: item.student?.profile?.personal?.category || '-',
      state: item.student?.profile?.personal?.state || '-',
    },
    priorityScore: item.priorityScore ?? 0,
    estimatedRank: item.estimatedRank ?? '-',
    externallyCovered: Boolean(item.externallyCovered),
  }));
}

// PATCH /applications/:id/verify
export async function verifyApplication(applicationId) {
  const { data } = await api.patch(`/applications/${applicationId}/verify`);
  const app = data.application;
  return {
    _id: app._id,
    trackingId: app.trackingId,
    status: app.status,
    adminRemark: app.adminRemark,
    history: (app.history || []).map((h) => ({
      status: h.status,
      remark: h.note || h.remark || '',
      timestamp: h.date || h.timestamp,
      actor: h.actor || 'System',
    })),
  };
}

// PATCH /applications/:id/decision { decision: "approved"|"rejected", remark }
export async function decideApplication(applicationId, { decision, remark }) {
  const { data } = await api.patch(`/applications/${applicationId}/decision`, {
    decision,
    remark,
  });
  const app = data.application;
  return {
    _id: app._id,
    trackingId: app.trackingId,
    status: app.status,
    adminRemark: app.adminRemark,
    history: (app.history || []).map((h) => ({
      status: h.status,
      remark: h.note || h.remark || '',
      timestamp: h.date || h.timestamp,
      actor: h.actor || 'System',
    })),
  };
}

// GET /notifications
export async function getNotifications() {
  const { data } = await api.get('/notifications');
  return data.notifications || [];
}

// PATCH /notifications/:id/read
export async function markNotificationRead(notificationId) {
  const { data } = await api.patch(`/notifications/${notificationId}/read`);
  return data.notification;
}

// PUT /users/me { name, phone, designation, address }
export async function updateCurrentAdmin({ name, phone, designation, address }) {
  const { data } = await api.put('/users/me', {
    name,
    phone,
    designation,
    address,
  });
  if (data.user) {
    updateStoredUser(data.user);
  }
  return data.user;
}

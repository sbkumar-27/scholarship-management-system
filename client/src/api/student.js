import api, {
  clearStoredAuth,
  setStoredAuth,
  updateStoredUser,
} from './client';

const STATE_EVENT = 'patrata:student-state-changed';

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

export async function register({ name, email, phone, password, role = 'student' }) {
  const { data } = await api.post('/auth/register', {
    name,
    email,
    phone,
    password,
    role,
  });
  setStoredAuth({ token: data.token, user: data.user });
  emitStateChanged();
  return data;
}

export async function login({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  setStoredAuth({ token: data.token, user: data.user });
  emitStateChanged();
  return data;
}

export async function logout() {
  clearStoredAuth();
  emitStateChanged();
}

export async function getMe() {
  const { data } = await api.get('/auth/me');
  if (data.user) {
    updateStoredUser(data.user);
  }
  return data.user;
}

export async function updateAccount({ name, phone }) {
  const { data } = await api.put('/users/me', { name, phone });
  if (data.user) {
    updateStoredUser(data.user);
  }
  emitStateChanged();
  return data.user;
}

export async function updateProfile({ section, data: sectionData }) {
  const { data } = await api.put('/students/me/profile', {
    section,
    data: sectionData,
  });
  if (data.user) {
    updateStoredUser(data.user);
  }
  emitStateChanged();
  return data.user;
}

export async function uploadDocument({ docType, file }) {
  const formData = new FormData();
  formData.append(docType, file);
  const { data } = await api.post('/students/me/documents', formData);
  if (data.user) {
    updateStoredUser(data.user);
  }
  emitStateChanged();
  return data.user;
}

export async function uploadDocuments(filesMap) {
  const formData = new FormData();
  Object.entries(filesMap || {}).forEach(([docType, file]) => {
    if (file) {
      formData.append(docType, file);
    }
  });
  const { data } = await api.post('/students/me/documents', formData);
  if (data.user) {
    updateStoredUser(data.user);
  }
  emitStateChanged();
  return data.user;
}

export async function aiVerify() {
  const { data } = await api.post('/students/me/ai-verify');
  try {
    const me = await getMe();
    emitStateChanged();
    return { ...data, user: me };
  } catch {
    emitStateChanged();
    return data;
  }
}

export async function getExternalScholarships() {
  const { data } = await api.get('/students/me/external-scholarships');
  return data.externalScholarships || [];
}

export async function addExternalScholarship({ name, provider, amount }) {
  const { data } = await api.post('/students/me/external-scholarships', {
    name,
    provider,
    amount: Number(amount),
  });
  emitStateChanged();
  return data.externalScholarships || [];
}

export async function deleteExternalScholarship(id) {
  const { data } = await api.delete(`/students/me/external-scholarships/${id}`);
  emitStateChanged();
  return data.externalScholarships || [];
}

export async function getScholarships(tab = 'eligible') {
  const { data } = await api.get('/scholarships', {
    params: { tab },
  });
  return data.scholarships || [];
}

export async function getScholarshipById(id) {
  const { data } = await api.get(`/scholarships/${id}`);
  return data.scholarship;
}

export async function getMyApplications() {
  const { data } = await api.get('/applications/me');
  return data.applications || [];
}

export async function applyToScholarship({ scholarshipId }) {
  const { data } = await api.post('/applications', { scholarshipId });
  emitStateChanged();
  return data;
}

export async function getNotifications() {
  const { data } = await api.get('/notifications');
  return data.notifications || [];
}

export async function markNotificationRead(id) {
  const { data } = await api.patch(`/notifications/${id}/read`);
  emitStateChanged();
  return data.notification;
}

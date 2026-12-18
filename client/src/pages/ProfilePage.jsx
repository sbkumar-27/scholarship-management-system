import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  ExternalLink,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Select,
  StudentLayout,
  useToast,
} from '../components';
import {
  addExternalScholarship,
  deleteExternalScholarship,
  getMe,
  subscribeStudentState,
  updateAccount,
  updateProfile,
  uploadDocument,
} from '../api/student';
import { getFileUrl } from '../api/client';
import {
  CATEGORIES,
  DOC_REQUIREMENTS,
  GENDERS,
  INDIAN_STATES,
  STUDY_YEARS,
} from '../utils/constants';
import {
  formatDate,
  formatINR,
  formatYear,
  getInitials,
  VERIFICATION_META,
} from '../utils/format';

function DetailRow({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm text-text">{value || '—'}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Account edit modal
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountForm, setAccountForm] = useState({ name: '', phone: '' });
  const [accountErrors, setAccountErrors] = useState({});

  // Section edit modal
  const [editSection, setEditSection] = useState(null); // 'personal' | 'education' | 'family' | null
  const [sectionForm, setSectionForm] = useState({});
  const [sectionErrors, setSectionErrors] = useState({});
  const [confirmReverifyOpen, setConfirmReverifyOpen] = useState(false);

  // External scholarship modal
  const [extModalOpen, setExtModalOpen] = useState(false);
  const [extForm, setExtForm] = useState({ name: '', provider: '', amount: '' });
  const [extErrors, setExtErrors] = useState({});

  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [uploadingDocType, setUploadingDocType] = useState(null);

  const loadProfile = useCallback(async () => {
    try {
      const me = await getMe();
      setUser(me);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
    return subscribeStudentState(loadProfile);
  }, [loadProfile]);

  const openAccountModal = () => {
    setAccountForm({ name: user?.name || '', phone: user?.phone || '' });
    setAccountErrors({});
    setAccountModalOpen(true);
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!accountForm.name.trim() || accountForm.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters.';
    }
    const digits = accountForm.phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    setAccountErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      const updated = await updateAccount({
        name: accountForm.name,
        phone: digits,
      });
      setUser(updated);
      setAccountModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const openSectionModal = (section) => {
    const current = user?.profile?.[section] || {};
    setSectionForm({
      ...current,
      dob: current.dob ? String(current.dob).split('T')[0] : '',
      year: current.year != null ? String(current.year) : '',
      cgpa: current.cgpa ?? '',
      class12Percent: current.class12Percent ?? '',
      annualIncome: current.annualIncome ?? '',
    });
    setSectionErrors({});
    setEditSection(section);
  };

  const validateSectionForm = () => {
    const errs = {};
    if (editSection === 'personal') {
      if (!sectionForm.dob) errs.dob = 'Date of birth is required.';
      if (!sectionForm.gender) errs.gender = 'Gender is required.';
      if (!sectionForm.category) errs.category = 'Category is required.';
      if (!sectionForm.state) errs.state = 'State is required.';
      if (!sectionForm.address?.trim()) errs.address = 'Address is required.';
    } else if (editSection === 'education') {
      if (!sectionForm.college?.trim()) errs.college = 'College is required.';
      if (!sectionForm.course?.trim()) errs.course = 'Course is required.';
      if (!sectionForm.year) errs.year = 'Year is required.';
      const cgpa = Number(sectionForm.cgpa);
      if (sectionForm.cgpa === '' || Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
        errs.cgpa = 'Enter a valid CGPA (0–10).';
      }
      const c12 = Number(sectionForm.class12Percent);
      if (
        sectionForm.class12Percent === '' ||
        Number.isNaN(c12) ||
        c12 < 0 ||
        c12 > 100
      ) {
        errs.class12Percent = 'Enter a valid Class 12 percentage (0–100).';
      }
    } else if (editSection === 'family') {
      if (!sectionForm.fatherName?.trim()) errs.fatherName = "Father's name is required.";
      if (!sectionForm.motherName?.trim()) errs.motherName = "Mother's name is required.";
      if (!sectionForm.occupation?.trim()) errs.occupation = 'Occupation is required.';
      const inc = Number(sectionForm.annualIncome);
      if (sectionForm.annualIncome === '' || Number.isNaN(inc) || inc < 0) {
        errs.annualIncome = 'Enter a valid annual income in ₹.';
      }
    }
    setSectionErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const commitSectionSave = async () => {
    setSaving(true);
    try {
      let payload = { ...sectionForm };
      if (editSection === 'education') {
        payload = {
          ...sectionForm,
          year: Number(sectionForm.year),
          cgpa: Number(sectionForm.cgpa),
          class12Percent: Number(sectionForm.class12Percent),
        };
      } else if (editSection === 'family') {
        payload = {
          ...sectionForm,
          annualIncome: Number(sectionForm.annualIncome),
        };
      }
      const updated = await updateProfile({ section: editSection, data: payload });
      setUser(updated);
      setConfirmReverifyOpen(false);
      setEditSection(null);
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDocumentUpload = async (docType, file) => {
    if (!file) return;
    const validType =
      ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type) ||
      /\.(pdf|jpe?g|png)$/i.test(file.name);
    if (!validType) {
      showToast('Only PDF, JPG, and PNG files are allowed.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must not exceed 5 MB.', 'error');
      return;
    }
    setUploadingDocType(docType);
    try {
      const updated = await uploadDocument({ docType, file });
      setUser(updated);
      showToast('Document uploaded.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload document.', 'error');
    } finally {
      setUploadingDocType(null);
    }
  };

  const handleSectionSubmit = async (e) => {
    e.preventDefault();
    if (!validateSectionForm()) return;

    const categoryChanged =
      editSection === 'personal' &&
      sectionForm.category !== user?.profile?.personal?.category;

    if (editSection === 'education' || editSection === 'family' || categoryChanged) {
      setConfirmReverifyOpen(true);
      return;
    }

    await commitSectionSave();
  };

  const handleAddExternal = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!extForm.name.trim()) errs.name = 'Scholarship name is required.';
    if (!extForm.provider.trim()) errs.provider = 'Provider is required.';
    const amt = Number(extForm.amount);
    if (extForm.amount === '' || Number.isNaN(amt) || amt <= 0) {
      errs.amount = 'Enter a valid ₹ amount.';
    }
    setExtErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await addExternalScholarship({
        name: extForm.name,
        provider: extForm.provider,
        amount: amt,
      });
      await loadProfile();
      setExtForm({ name: '', provider: '', amount: '' });
      setExtModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveExternal = async (id) => {
    setRemovingId(id);
    try {
      await deleteExternalScholarship(id);
      await loadProfile();
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <StudentLayout>
        <PageHeader title="Profile" subtitle="Manage your student profile." />
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading profile...</span>
        </div>
      </StudentLayout>
    );
  }

  const verificationMeta =
    VERIFICATION_META[user?.verification?.status] || VERIFICATION_META.incomplete;
  const personal = user?.profile?.personal || {};
  const education = user?.profile?.education || {};
  const family = user?.profile?.family || {};
  const externalScholarships = user?.externalScholarships || [];

  return (
    <StudentLayout>
      <PageHeader
        title="Profile"
        subtitle="Review and update your personal, academic, and family details."
      />

      <div className="flex flex-col gap-6">
        {/* Top Account Card */}
        <Card>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-primary-tint text-sm font-semibold text-primary">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-text">
                    {user?.name}
                  </h2>
                  <Badge variant={verificationMeta.variant}>
                    {verificationMeta.label}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {user?.email} · {user?.phone || 'Phone not set'}
                </p>
              </div>
            </div>

            <Button variant="secondary" onClick={openAccountModal}>
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </Button>
          </div>
        </Card>

        {/* Three Profile Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Personal */}
          <Card>
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-semibold text-text">Personal</h3>
              <Button
                variant="secondary"
                className="px-2.5 py-1 text-xs"
                onClick={() => openSectionModal('personal')}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
            </div>
            <dl className="grid grid-cols-1 gap-3">
              <DetailRow label="Date of Birth" value={formatDate(personal.dob)} />
              <DetailRow label="Gender" value={personal.gender} />
              <DetailRow label="Category" value={personal.category} />
              <DetailRow label="State" value={personal.state} />
              <DetailRow label="Address" value={personal.address} />
            </dl>
          </Card>

          {/* Education */}
          <Card>
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-semibold text-text">Education</h3>
              <Button
                variant="secondary"
                className="px-2.5 py-1 text-xs"
                onClick={() => openSectionModal('education')}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
            </div>
            <dl className="grid grid-cols-1 gap-3">
              <DetailRow label="College" value={education.college} />
              <DetailRow label="Course" value={education.course} />
              <DetailRow label="Year" value={formatYear(education.year)} />
              <DetailRow
                label="CGPA"
                value={education.cgpa !== '' && education.cgpa != null ? String(education.cgpa) : '—'}
              />
              <DetailRow
                label="Class 12 Percentage"
                value={
                  education.class12Percent !== '' && education.class12Percent != null
                    ? `${education.class12Percent}%`
                    : '—'
                }
              />
            </dl>
          </Card>

          {/* Family */}
          <Card>
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-semibold text-text">Family</h3>
              <Button
                variant="secondary"
                className="px-2.5 py-1 text-xs"
                onClick={() => openSectionModal('family')}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
            </div>
            <dl className="grid grid-cols-1 gap-3">
              <DetailRow label="Father's Name" value={family.fatherName} />
              <DetailRow label="Mother's Name" value={family.motherName} />
              <DetailRow label="Occupation" value={family.occupation} />
              <DetailRow
                label="Annual Income"
                value={
                  family.annualIncome !== '' && family.annualIncome != null
                    ? formatINR(family.annualIncome)
                    : '—'
                }
              />
            </dl>
          </Card>
        </div>

        {/* External Scholarships Card */}
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <h3 className="text-sm font-semibold text-text">
                External scholarships
              </h3>
              <p className="text-xs text-muted">
                Declare other government or private scholarships you receive.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                setExtForm({ name: '', provider: '', amount: '' });
                setExtErrors({});
                setExtModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Add scholarship</span>
            </Button>
          </div>

          {externalScholarships.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No external scholarships added"
              description="Add any external tuition concessions or grants you currently receive."
            />
          ) : (
            <ul className="divide-y divide-border">
              {externalScholarships.map((item) => (
                <li
                  key={item._id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-text">{item.name}</p>
                      <Badge variant={item.verified ? 'success' : 'neutral'}>
                        {item.verified ? 'Verified' : 'Not verified'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.provider} · {formatINR(item.amount)}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    className="self-start px-2.5 py-1 text-xs sm:self-center"
                    disabled={removingId === item._id}
                    onClick={() => handleRemoveExternal(item._id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-danger" />
                    <span>Remove</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Documents Card */}
        <Card>
          <div className="mb-4 border-b border-border pb-3">
            <h3 className="text-sm font-semibold text-text">Documents</h3>
            <p className="text-xs text-muted">
              PDF, JPG, or PNG files up to 5 MB. Uploading a new file replaces the existing one.
            </p>
          </div>
          <ul className="divide-y divide-border">
            {DOC_REQUIREMENTS.map((req) => {
              const doc = (user?.documents || []).find((d) => d.docType === req.docType);
              const isUploading = uploadingDocType === req.docType;
              const fileName = doc?.filePath ? doc.filePath.split('/').pop() : '';

              return (
                <li
                  key={req.docType}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <p className="text-sm font-medium text-text">{req.label}</p>
                      <Badge variant={doc ? 'success' : 'neutral'}>
                        {doc ? 'Uploaded' : 'Not uploaded'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {doc ? fileName : req.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {doc && (
                      <a
                        href={getFileUrl(doc.filePath)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-white px-2.5 py-1.5 text-xs font-medium text-text hover:bg-primary-tint hover:text-primary"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>View</span>
                      </a>
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-border bg-white px-2.5 py-1.5 text-xs font-medium text-text hover:bg-primary-tint hover:text-primary">
                      {isUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>{isUploading ? 'Uploading...' : doc ? 'Replace' : 'Upload'}</span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        disabled={isUploading}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleDocumentUpload(req.docType, file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Edit Account Modal */}
      <Modal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        title="Edit Account Details"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setAccountModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" form="edit-account-form" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Save</span>
            </Button>
          </>
        }
      >
        <form
          id="edit-account-form"
          onSubmit={handleSaveAccount}
          className="flex flex-col gap-4"
        >
          <Input
            id="acc-name"
            label="Full Name"
            value={accountForm.name}
            onChange={(e) => {
              setAccountForm((f) => ({ ...f, name: e.target.value }));
              setAccountErrors((err) => ({ ...err, name: '' }));
            }}
            error={accountErrors.name}
          />
          <Input
            id="acc-phone"
            label="Phone Number"
            type="tel"
            value={accountForm.phone}
            onChange={(e) => {
              setAccountForm((f) => ({ ...f, phone: e.target.value }));
              setAccountErrors((err) => ({ ...err, phone: '' }));
            }}
            error={accountErrors.phone}
          />
        </form>
      </Modal>

      {/* Edit Profile Section Modal */}
      <Modal
        isOpen={Boolean(editSection) && !confirmReverifyOpen}
        onClose={() => setEditSection(null)}
        title={
          editSection === 'personal'
            ? 'Edit Personal Details'
            : editSection === 'education'
            ? 'Edit Education Details'
            : 'Edit Family Details'
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setEditSection(null)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" form="edit-section-form" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Save Changes</span>
            </Button>
          </>
        }
      >
        <form
          id="edit-section-form"
          onSubmit={handleSectionSubmit}
          className="flex flex-col gap-4"
        >
          {editSection === 'personal' && (
            <>
              <Input
                id="edit-dob"
                label="Date of Birth"
                type="date"
                value={sectionForm.dob || ''}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, dob: e.target.value }))
                }
                error={sectionErrors.dob}
              />
              <Select
                id="edit-gender"
                label="Gender"
                value={sectionForm.gender || ''}
                options={GENDERS.map((g) => ({ value: g, label: g }))}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, gender: e.target.value }))
                }
                error={sectionErrors.gender}
              />
              <Select
                id="edit-category"
                label="Category"
                value={sectionForm.category || ''}
                options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, category: e.target.value }))
                }
                error={sectionErrors.category}
              />
              <Select
                id="edit-state"
                label="State"
                value={sectionForm.state || ''}
                options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, state: e.target.value }))
                }
                error={sectionErrors.state}
              />
              <Input
                id="edit-address"
                label="Address"
                value={sectionForm.address || ''}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, address: e.target.value }))
                }
                error={sectionErrors.address}
              />
            </>
          )}

          {editSection === 'education' && (
            <>
              <Input
                id="edit-college"
                label="College"
                value={sectionForm.college || ''}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, college: e.target.value }))
                }
                error={sectionErrors.college}
              />
              <Input
                id="edit-course"
                label="Course"
                value={sectionForm.course || ''}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, course: e.target.value }))
                }
                error={sectionErrors.course}
              />
              <Select
                id="edit-year"
                label="Year"
                value={sectionForm.year || ''}
                options={STUDY_YEARS}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, year: e.target.value }))
                }
                error={sectionErrors.year}
              />
              <Input
                id="edit-cgpa"
                label="CGPA"
                type="number"
                step="0.01"
                value={sectionForm.cgpa ?? ''}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, cgpa: e.target.value }))
                }
                error={sectionErrors.cgpa}
              />
              <Input
                id="edit-c12"
                label="Class 12 Percentage (%)"
                type="number"
                step="0.1"
                value={sectionForm.class12Percent ?? ''}
                onChange={(e) =>
                  setSectionForm((f) => ({
                    ...f,
                    class12Percent: e.target.value,
                  }))
                }
                error={sectionErrors.class12Percent}
              />
            </>
          )}

          {editSection === 'family' && (
            <>
              <Input
                id="edit-father"
                label="Father's Name"
                value={sectionForm.fatherName || ''}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, fatherName: e.target.value }))
                }
                error={sectionErrors.fatherName}
              />
              <Input
                id="edit-mother"
                label="Mother's Name"
                value={sectionForm.motherName || ''}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, motherName: e.target.value }))
                }
                error={sectionErrors.motherName}
              />
              <Input
                id="edit-occupation"
                label="Occupation"
                value={sectionForm.occupation || ''}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, occupation: e.target.value }))
                }
                error={sectionErrors.occupation}
              />
              <Input
                id="edit-income"
                label="Annual Income (₹)"
                type="number"
                min="0"
                step="1000"
                value={sectionForm.annualIncome ?? ''}
                onChange={(e) =>
                  setSectionForm((f) => ({
                    ...f,
                    annualIncome: e.target.value,
                  }))
                }
                helperText={
                  sectionForm.annualIncome !== '' &&
                  !Number.isNaN(Number(sectionForm.annualIncome))
                    ? `Formatted: ${formatINR(sectionForm.annualIncome)}`
                    : ''
                }
                error={sectionErrors.annualIncome}
              />
            </>
          )}
        </form>
      </Modal>

      {/* Re-verification Confirmation Modal */}
      <Modal
        isOpen={confirmReverifyOpen}
        onClose={() => setConfirmReverifyOpen(false)}
        title="Confirm Profile Update"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmReverifyOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={commitSectionSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Continue</span>
            </Button>
          </>
        }
      >
        <p className="text-sm text-text">
          Changing this sends your verified applications for re-verification.
          Continue?
        </p>
      </Modal>

      {/* Add External Scholarship Modal */}
      <Modal
        isOpen={extModalOpen}
        onClose={() => setExtModalOpen(false)}
        title="Add External Scholarship"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setExtModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" form="add-ext-form" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Add</span>
            </Button>
          </>
        }
      >
        <form
          id="add-ext-form"
          onSubmit={handleAddExternal}
          className="flex flex-col gap-4"
        >
          <Input
            id="ext-name"
            label="Scholarship Name"
            placeholder="e.g. Tamil Nadu First Graduate Concession"
            value={extForm.name}
            onChange={(e) => {
              setExtForm((f) => ({ ...f, name: e.target.value }));
              setExtErrors((err) => ({ ...err, name: '' }));
            }}
            error={extErrors.name}
          />
          <Input
            id="ext-provider"
            label="Provider"
            placeholder="e.g. Directorate of Technical Education"
            value={extForm.provider}
            onChange={(e) => {
              setExtForm((f) => ({ ...f, provider: e.target.value }));
              setExtErrors((err) => ({ ...err, provider: '' }));
            }}
            error={extErrors.provider}
          />
          <Input
            id="ext-amount"
            label="Annual Amount (₹)"
            type="number"
            min="1"
            placeholder="25000"
            value={extForm.amount}
            onChange={(e) => {
              setExtForm((f) => ({ ...f, amount: e.target.value }));
              setExtErrors((err) => ({ ...err, amount: '' }));
            }}
            error={extErrors.amount}
          />
        </form>
      </Modal>
    </StudentLayout>
  );
}

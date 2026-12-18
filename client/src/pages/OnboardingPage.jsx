import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { Badge, Button, Card, Input, PageHeader, Select, Table, useToast } from '../components';
import {
  addExternalScholarship,
  aiVerify,
  deleteExternalScholarship,
  getMe,
  updateProfile,
  uploadDocuments,
} from '../api/student';
import {
  CATEGORIES,
  DOC_REQUIREMENTS,
  GENDERS,
  INDIAN_STATES,
  STUDY_YEARS,
} from '../utils/constants';
import { formatFileSize, formatINR } from '../utils/format';

const STEPS = [
  { key: 'personal', label: 'Personal' },
  { key: 'education', label: 'Education' },
  { key: 'family', label: 'Family' },
  { key: 'documents', label: 'Documents' },
  { key: 'external', label: 'External' },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const ALLOWED_EXT_REGEX = /\.(pdf|jpe?g|png)$/i;

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [savingStep, setSavingStep] = useState(false);

  const [personal, setPersonal] = useState({
    dob: '',
    gender: '',
    category: '',
    state: 'Tamil Nadu',
    address: '',
  });
  const [education, setEducation] = useState({
    college: '',
    course: '',
    year: '',
    cgpa: '',
    class12Percent: '',
  });
  const [family, setFamily] = useState({
    fatherName: '',
    motherName: '',
    occupation: '',
    annualIncome: '',
  });
  const [documents, setDocuments] = useState({});
  const [docErrors, setDocErrors] = useState({});

  const [noExternal, setNoExternal] = useState(false);
  const [externalRows, setExternalRows] = useState([
    { id: 'row_1', name: '', provider: '', amount: '' },
  ]);
  const [existingExternalIds, setExistingExternalIds] = useState([]);

  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const user = await getMe();
        if (!active) return;
        if (user?.profile?.personal) {
          setPersonal((prev) => ({
            ...prev,
            ...user.profile.personal,
            dob: user.profile.personal.dob
              ? String(user.profile.personal.dob).split('T')[0]
              : '',
          }));
        }
        if (user?.profile?.education) {
          setEducation((prev) => ({
            ...prev,
            ...user.profile.education,
            year: user.profile.education.year != null ? String(user.profile.education.year) : '',
            cgpa: user.profile.education.cgpa ?? '',
            class12Percent: user.profile.education.class12Percent ?? '',
          }));
        }
        if (user?.profile?.family) {
          setFamily((prev) => ({
            ...prev,
            ...user.profile.family,
            annualIncome: user.profile.family.annualIncome ?? '',
          }));
        }
        if (user?.documents?.length) {
          const docMap = {};
          user.documents.forEach((doc) => {
            docMap[doc.docType] = {
              name: doc.fileName || doc.filePath.split('/').pop(),
              size: doc.fileSize || 0,
              uploaded: true,
            };
          });
          setDocuments(docMap);
        }
        if (user?.externalScholarships?.length) {
          setExistingExternalIds(user.externalScholarships.map((s) => s._id));
          setExternalRows(
            user.externalScholarships.map((s) => ({
              id: s._id,
              name: s.name,
              provider: s.provider,
              amount: String(s.amount),
            }))
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const validateCurrentStep = () => {
    const nextErrors = {};

    if (step === 0) {
      if (!personal.dob) nextErrors.dob = 'Date of birth is required.';
      if (!personal.gender) nextErrors.gender = 'Gender is required.';
      if (!personal.category) nextErrors.category = 'Category is required.';
      if (!personal.state) nextErrors.state = 'State is required.';
      if (!personal.address.trim()) nextErrors.address = 'Address is required.';
    } else if (step === 1) {
      if (!education.college.trim()) nextErrors.college = 'College name is required.';
      if (!education.course.trim()) nextErrors.course = 'Course name is required.';
      if (!education.year) nextErrors.year = 'Year of study is required.';
      const cgpaNum = Number(education.cgpa);
      if (education.cgpa === '' || Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
        nextErrors.cgpa = 'Enter a valid CGPA between 0 and 10.';
      }
      const c12Num = Number(education.class12Percent);
      if (
        education.class12Percent === '' ||
        Number.isNaN(c12Num) ||
        c12Num < 0 ||
        c12Num > 100
      ) {
        nextErrors.class12Percent = 'Enter a valid Class 12 percentage (0–100).';
      }
    } else if (step === 2) {
      if (!family.fatherName.trim()) nextErrors.fatherName = "Father's name is required.";
      if (!family.motherName.trim()) nextErrors.motherName = "Mother's name is required.";
      if (!family.occupation.trim()) nextErrors.occupation = 'Occupation is required.';
      const inc = Number(family.annualIncome);
      if (family.annualIncome === '' || Number.isNaN(inc) || inc < 0) {
        nextErrors.annualIncome = 'Enter a valid annual family income in ₹.';
      }
    } else if (step === 3) {
      const missingDocs = {};
      DOC_REQUIREMENTS.forEach((req) => {
        if (!documents[req.docType]) {
          missingDocs[req.docType] = `Please upload ${req.label}.`;
        }
      });
      if (Object.keys(missingDocs).length > 0) {
        setDocErrors((prev) => ({ ...prev, ...missingDocs }));
        return false;
      }
    } else if (step === 4 && !noExternal) {
      const validRows = externalRows.filter(
        (r) => r.name.trim() || r.provider.trim() || r.amount !== ''
      );
      if (validRows.length === 0) {
        nextErrors.external = 'Add at least one scholarship or select "I don\'t have any".';
      } else {
        const hasInvalid = validRows.some(
          (r) =>
            !r.name.trim() ||
            !r.provider.trim() ||
            r.amount === '' ||
            Number.isNaN(Number(r.amount)) ||
            Number(r.amount) <= 0
        );
        if (hasInvalid) {
          nextErrors.external = 'Complete name, provider, and a valid ₹ amount for each row.';
        }
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFileChange = async (docType, file) => {
    if (!file) return;
    setDocErrors((prev) => ({ ...prev, [docType]: '' }));

    const validType =
      ALLOWED_TYPES.includes(file.type) || ALLOWED_EXT_REGEX.test(file.name);
    if (!validType) {
      setDocErrors((prev) => ({
        ...prev,
        [docType]: 'Only PDF, JPG, or PNG files are allowed.',
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setDocErrors((prev) => ({
        ...prev,
        [docType]: 'File size must not exceed 5 MB.',
      }));
      return;
    }

    setDocuments((prev) => ({
      ...prev,
      [docType]: {
        file,
        name: file.name,
        size: file.size,
        uploaded: false,
      },
    }));
  };

  const handleNext = async () => {
    if (!validateCurrentStep()) return;

    setSavingStep(true);
    try {
      if (step === 0) {
        await updateProfile({ section: 'personal', data: personal });
      } else if (step === 1) {
        await updateProfile({
          section: 'education',
          data: {
            ...education,
            year: Number(education.year),
            cgpa: Number(education.cgpa),
            class12Percent: Number(education.class12Percent),
          },
        });
      } else if (step === 2) {
        await updateProfile({
          section: 'family',
          data: {
            ...family,
            annualIncome: Number(family.annualIncome),
          },
        });
      } else if (step === 3) {
        const filesToUpload = {};
        Object.entries(documents).forEach(([docType, entry]) => {
          if (entry?.file) {
            filesToUpload[docType] = entry.file;
          }
        });
        if (Object.keys(filesToUpload).length > 0) {
          await uploadDocuments(filesToUpload);
          setDocuments((prev) => {
            const next = { ...prev };
            Object.keys(filesToUpload).forEach((k) => {
              if (next[k]) next[k] = { ...next[k], uploaded: true };
            });
            return next;
          });
        }
      }
      setErrors({});
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
    } catch (err) {
      showToast(err.message || 'Failed to save step.', 'error');
    } finally {
      setSavingStep(false);
    }
  };

  const handleFinish = async () => {
    if (!validateCurrentStep()) return;

    setVerifying(true);
    try {
      // Persist all sections cleanly before verification
      await updateProfile({ section: 'personal', data: personal });
      await updateProfile({
        section: 'education',
        data: {
          ...education,
          year: Number(education.year),
          cgpa: Number(education.cgpa),
          class12Percent: Number(education.class12Percent),
        },
      });
      await updateProfile({
        section: 'family',
        data: {
          ...family,
          annualIncome: Number(family.annualIncome),
        },
      });

      // Upload any newly selected documents as multipart FormData
      const filesToUpload = {};
      Object.entries(documents).forEach(([docType, entry]) => {
        if (entry?.file) {
          filesToUpload[docType] = entry.file;
        }
      });
      if (Object.keys(filesToUpload).length > 0) {
        await uploadDocuments(filesToUpload);
      }

      // Sync external scholarships
      for (const id of existingExternalIds) {
        await deleteExternalScholarship(id);
      }

      if (!noExternal) {
        const filled = externalRows.filter(
          (r) => r.name.trim() && r.provider.trim() && Number(r.amount) > 0
        );
        for (const row of filled) {
          await addExternalScholarship({
            name: row.name,
            provider: row.provider,
            amount: Number(row.amount),
          });
        }
      }

      const result = await aiVerify();
      setVerifyResult(result);
    } catch (err) {
      showToast(err.message || 'Failed to complete onboarding.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading onboarding...</span>
        </div>
      </div>
    );
  }

  if (verifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md py-12 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <h2 className="mt-4 text-base font-semibold text-text">
            Checking your documents
          </h2>
          <p className="mt-1 text-sm text-muted">
            Verifying your entered details against uploaded certificates.
          </p>
        </Card>
      </div>
    );
  }

  if (verifyResult) {
    const isVerified = verifyResult.status === 'ai_verified';
    const checkColumns = [
      { key: 'field', header: 'Field' },
      { key: 'entered', header: 'Entered' },
      { key: 'found', header: 'Found in Document' },
      {
        key: 'match',
        header: 'Result',
        render: (row) => (
          <Badge variant={row.match ? 'success' : 'warning'}>
            {row.match ? 'Match' : 'Mismatch'}
          </Badge>
        ),
      },
    ];

    return (
      <div className="min-h-screen bg-background p-4 md:p-6">
        <div className="mx-auto max-w-2xl">
          <PageHeader
            title="Verification Summary"
            subtitle="Automated comparison of your profile details and uploaded documents."
          />

          <div
            className={`mb-5 flex items-start gap-3 rounded-[6px] border p-4 ${
              isVerified
                ? 'border-success/30 bg-primary-tint text-success'
                : 'border-warning/30 bg-warning/10 text-warning'
            }`}
          >
            {isVerified ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            )}
            <div>
              <p className="text-sm font-semibold">{verifyResult.message}</p>
              <p className="mt-0.5 text-xs">
                {isVerified
                  ? 'Your profile is verified and ready for scholarship applications.'
                  : 'You can still view scholarships while our administration team reviews the flagged entry.'}
              </p>
            </div>
          </div>

          <Table columns={checkColumns} data={verifyResult.aiChecks || verifyResult.checks || []} />

          <div className="mt-6 flex justify-end">
            <Button onClick={() => navigate('/home')}>Go to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title="Student Onboarding"
          subtitle="Complete your profile and upload required documents to check scholarship eligibility."
        />

        {/* 5-step indicator */}
        <div className="mb-6 grid grid-cols-5 gap-2">
          {STEPS.map((item, idx) => {
            const done = idx < step;
            const current = idx === step;
            return (
              <div
                key={item.key}
                className={`flex items-center gap-2 rounded-[6px] border px-2.5 py-2 text-xs font-medium ${
                  current
                    ? 'border-primary bg-primary-tint text-primary'
                    : done
                    ? 'border-primary/40 bg-white text-text'
                    : 'border-border bg-white text-muted'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] ${
                    current
                      ? 'border-primary bg-primary text-white'
                      : done
                      ? 'border-primary bg-primary-tint text-primary'
                      : 'border-border bg-background text-muted'
                  }`}
                >
                  {done ? <Check className="h-3 w-3" /> : idx + 1}
                </span>
                <span className="hidden truncate sm:inline">{item.label}</span>
              </div>
            );
          })}
        </div>

        <Card>
          <h2 className="text-base font-semibold text-text">
            Step {step + 1} of {STEPS.length}: {STEPS[step].label}
          </h2>

          {step === 0 && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="dob"
                label="Date of Birth"
                type="date"
                value={personal.dob}
                onChange={(e) => {
                  setPersonal((p) => ({ ...p, dob: e.target.value }));
                  setErrors((err) => ({ ...err, dob: '' }));
                }}
                error={errors.dob}
              />
              <Select
                id="gender"
                label="Gender"
                placeholder="Select gender"
                value={personal.gender}
                options={GENDERS.map((g) => ({ value: g, label: g }))}
                onChange={(e) => {
                  setPersonal((p) => ({ ...p, gender: e.target.value }));
                  setErrors((err) => ({ ...err, gender: '' }));
                }}
                error={errors.gender}
              />
              <Select
                id="category"
                label="Category"
                placeholder="Select category"
                value={personal.category}
                options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                onChange={(e) => {
                  setPersonal((p) => ({ ...p, category: e.target.value }));
                  setErrors((err) => ({ ...err, category: '' }));
                }}
                error={errors.category}
              />
              <Select
                id="state"
                label="State of Domicile"
                placeholder="Select state"
                value={personal.state}
                options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
                onChange={(e) => {
                  setPersonal((p) => ({ ...p, state: e.target.value }));
                  setErrors((err) => ({ ...err, state: '' }));
                }}
                error={errors.state}
              />
              <div className="sm:col-span-2">
                <Input
                  id="address"
                  label="Residential Address"
                  type="text"
                  placeholder="Door no., street, city, PIN code"
                  value={personal.address}
                  onChange={(e) => {
                    setPersonal((p) => ({ ...p, address: e.target.value }));
                    setErrors((err) => ({ ...err, address: '' }));
                  }}
                  error={errors.address}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  id="college"
                  label="College / Institution"
                  type="text"
                  placeholder="e.g. College of Engineering, Guindy"
                  value={education.college}
                  onChange={(e) => {
                    setEducation((ed) => ({ ...ed, college: e.target.value }));
                    setErrors((err) => ({ ...err, college: '' }));
                  }}
                  error={errors.college}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  id="course"
                  label="Course / Degree"
                  type="text"
                  placeholder="e.g. B.E. Computer Science and Engineering"
                  value={education.course}
                  onChange={(e) => {
                    setEducation((ed) => ({ ...ed, course: e.target.value }));
                    setErrors((err) => ({ ...err, course: '' }));
                  }}
                  error={errors.course}
                />
              </div>
              <Select
                id="year"
                label="Current Year"
                placeholder="Select year"
                value={education.year}
                options={STUDY_YEARS}
                onChange={(e) => {
                  setEducation((ed) => ({ ...ed, year: e.target.value }));
                  setErrors((err) => ({ ...err, year: '' }));
                }}
                error={errors.year}
              />
              <Input
                id="cgpa"
                label="Current CGPA (out of 10)"
                type="number"
                step="0.01"
                min="0"
                max="10"
                placeholder="e.g. 8.5"
                value={education.cgpa}
                onChange={(e) => {
                  setEducation((ed) => ({ ...ed, cgpa: e.target.value }));
                  setErrors((err) => ({ ...err, cgpa: '' }));
                }}
                error={errors.cgpa}
              />
              <div className="sm:col-span-2">
                <Input
                  id="class12Percent"
                  label="Class 12 Percentage (%)"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="e.g. 92.4"
                  value={education.class12Percent}
                  onChange={(e) => {
                    setEducation((ed) => ({ ...ed, class12Percent: e.target.value }));
                    setErrors((err) => ({ ...err, class12Percent: '' }));
                  }}
                  error={errors.class12Percent}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="fatherName"
                label="Father's Name"
                type="text"
                placeholder="Full name"
                value={family.fatherName}
                onChange={(e) => {
                  setFamily((f) => ({ ...f, fatherName: e.target.value }));
                  setErrors((err) => ({ ...err, fatherName: '' }));
                }}
                error={errors.fatherName}
              />
              <Input
                id="motherName"
                label="Mother's Name"
                type="text"
                placeholder="Full name"
                value={family.motherName}
                onChange={(e) => {
                  setFamily((f) => ({ ...f, motherName: e.target.value }));
                  setErrors((err) => ({ ...err, motherName: '' }));
                }}
                error={errors.motherName}
              />
              <Input
                id="occupation"
                label="Parent / Guardian Occupation"
                type="text"
                placeholder="e.g. Agriculture / Small Retail"
                value={family.occupation}
                onChange={(e) => {
                  setFamily((f) => ({ ...f, occupation: e.target.value }));
                  setErrors((err) => ({ ...err, occupation: '' }));
                }}
                error={errors.occupation}
              />
              <Input
                id="annualIncome"
                label="Annual Family Income (₹)"
                type="number"
                min="0"
                step="1000"
                placeholder="e.g. 180000"
                value={family.annualIncome}
                onChange={(e) => {
                  setFamily((f) => ({ ...f, annualIncome: e.target.value }));
                  setErrors((err) => ({ ...err, annualIncome: '' }));
                }}
                helperText={
                  family.annualIncome !== '' && !Number.isNaN(Number(family.annualIncome))
                    ? `Formatted: ${formatINR(family.annualIncome)}`
                    : 'Enter total annual household income in INR'
                }
                error={errors.annualIncome}
              />
            </div>
          )}

          {step === 3 && (
            <div className="mt-4 flex flex-col gap-3">
              <p className="text-xs text-muted">
                Accepted formats: PDF, JPG, PNG. Maximum file size 5 MB per document.
              </p>
              {DOC_REQUIREMENTS.map((req) => {
                const uploaded = documents[req.docType];
                const err = docErrors[req.docType];
                const inputId = `doc-${req.docType}`;
                return (
                  <div
                    key={req.docType}
                    className={`flex flex-col justify-between gap-3 rounded-[6px] border p-3.5 sm:flex-row sm:items-center ${
                      err ? 'border-danger' : 'border-border'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text">{req.label}</p>
                      <p className="text-xs text-muted">{req.description}</p>
                      {uploaded && (
                        <div className="mt-1.5 flex items-center gap-2 text-xs text-primary">
                          <FileText className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate font-medium">{uploaded.name}</span>
                          <span className="shrink-0 text-muted">
                            ({formatFileSize(uploaded.size)})
                          </span>
                        </div>
                      )}
                      {err && <p className="mt-1 text-xs text-danger">{err}</p>}
                    </div>

                    <div className="shrink-0">
                      <input
                        id={inputId}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileChange(req.docType, file);
                          e.target.value = '';
                        }}
                      />
                      <label
                        htmlFor={inputId}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-border bg-white px-3 py-1.5 text-xs font-medium text-text hover:bg-primary-tint"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploaded ? 'Replace' : 'Upload'}</span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {step === 4 && (
            <div className="mt-4 flex flex-col gap-4">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-[6px] border border-border bg-background px-3 py-2.5 text-sm text-text">
                <input
                  type="checkbox"
                  checked={noExternal}
                  onChange={(e) => {
                    setNoExternal(e.target.checked);
                    setErrors((err) => ({ ...err, external: '' }));
                  }}
                  className="h-4 w-4 accent-primary"
                />
                <span>I don't have any external scholarships</span>
              </label>

              {!noExternal && (
                <div className="flex flex-col gap-3">
                  {externalRows.map((row, index) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 gap-3 rounded-[6px] border border-border p-3 sm:grid-cols-12 sm:items-end"
                    >
                      <div className="sm:col-span-5">
                        <Input
                          id={`ext-name-${index}`}
                          label="Scholarship Name"
                          placeholder="e.g. First Graduate Concession"
                          value={row.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setExternalRows((rows) =>
                              rows.map((r) => (r.id === row.id ? { ...r, name: val } : r))
                            );
                            setErrors((err) => ({ ...err, external: '' }));
                          }}
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <Input
                          id={`ext-provider-${index}`}
                          label="Provider"
                          placeholder="e.g. Govt. of Tamil Nadu"
                          value={row.provider}
                          onChange={(e) => {
                            const val = e.target.value;
                            setExternalRows((rows) =>
                              rows.map((r) =>
                                r.id === row.id ? { ...r, provider: val } : r
                              )
                            );
                            setErrors((err) => ({ ...err, external: '' }));
                          }}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Input
                          id={`ext-amount-${index}`}
                          label="Amount (₹)"
                          type="number"
                          min="0"
                          placeholder="25000"
                          value={row.amount}
                          onChange={(e) => {
                            const val = e.target.value;
                            setExternalRows((rows) =>
                              rows.map((r) =>
                                r.id === row.id ? { ...r, amount: val } : r
                              )
                            );
                            setErrors((err) => ({ ...err, external: '' }));
                          }}
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-1">
                        <button
                          type="button"
                          aria-label="Remove scholarship row"
                          disabled={externalRows.length === 1}
                          onClick={() =>
                            setExternalRows((rows) =>
                              rows.filter((r) => r.id !== row.id)
                            )
                          }
                          className="rounded-[6px] border border-border p-2 text-muted hover:bg-background hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        setExternalRows((rows) => [
                          ...rows,
                          { id: `row_${Date.now()}`, name: '', provider: '', amount: '' },
                        ])
                      }
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add another scholarship</span>
                    </Button>
                  </div>
                </div>
              )}

              {errors.external && (
                <p className="text-xs text-danger">{errors.external}</p>
              )}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
            <Button
              variant="secondary"
              disabled={step === 0 || savingStep}
              onClick={() => {
                setErrors({});
                setStep((s) => Math.max(0, s - 1));
              }}
            >
              Back
            </Button>

            {step < STEPS.length - 1 ? (
              <Button onClick={handleNext} disabled={savingStep}>
                {savingStep && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Next</span>
              </Button>
            ) : (
              <Button onClick={handleFinish}>Finish & Verify</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

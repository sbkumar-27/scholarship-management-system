import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  AdminLayout,
  Badge,
  Button,
  EmptyState,
  LoadingState,
  Modal,
  PageHeader,
  SidePanel,
  Table,
  useToast,
} from '../components';
import {
  getAdminStudents,
  updateStudentVerification,
  verifyExternalScholarship,
} from '../api/admin';
import { formatDate, formatINR } from '../utils/format';

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'ai_flagged', label: 'AI-flagged' },
  { key: 'admin_verified', label: 'Verified' },
  { key: 'rejected', label: 'Rejected' },
];

const STATUS_BADGE = {
  pending: { label: 'Pending', variant: 'neutral' },
  ai_flagged: { label: 'AI Flagged', variant: 'danger' },
  admin_verified: { label: 'Verified', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

function openMockDocumentInNewTab(student, doc) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${doc.docType} - ${student.name}</title>
  <style>
    body { font-family: "IBM Plex Sans", system-ui, sans-serif; background: #FAFAF7; color: #1C1C1A; padding: 40px; }
    .sheet { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #E4E4DF; border-radius: 6px; padding: 32px; }
    .tag { display: inline-block; padding: 4px 10px; border-radius: 6px; background: #E8F0EA; color: #1F5135; font-size: 12px; font-weight: 600; }
    h1 { font-size: 20px; margin: 16px 0 4px; }
    p { color: #6B6B66; font-size: 14px; margin: 4px 0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 24px; padding-top: 20px; border-top: 1px solid #E4E4DF; }
    .label { font-size: 12px; color: #6B6B66; }
    .val { font-size: 14px; font-weight: 600; margin-top: 2px; }
  </style>
</head>
<body>
  <div class="sheet">
    <span class="tag">Patrata Document Preview</span>
    <h1>${doc.docType}</h1>
    <p>File reference: ${doc.filePath}</p>
    <div class="grid">
      <div><div class="label">Student Name</div><div class="val">${student.profile.personal.fullName}</div></div>
      <div><div class="label">College</div><div class="val">${student.profile.education.college}</div></div>
      <div><div class="label">Roll Number</div><div class="val">${student.profile.education.rollNumber}</div></div>
      <div><div class="label">Annual Family Income</div><div class="val">₹${Number(student.profile.family.annualIncome).toLocaleString('en-IN')}</div></div>
      <div><div class="label">Category</div><div class="val">${student.profile.personal.category}</div></div>
      <div><div class="label">State</div><div class="val">${student.profile.personal.state}</div></div>
    </div>
  </div>
</body>
</html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export default function AdminVerificationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const initialTab = TABS.some((t) => t.key === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'pending';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [actionLoading, setActionLoading] = useState(false);
  const [verifyingExtId, setVerifyingExtId] = useState(null);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectRemark, setRejectRemark] = useState('');
  const [rejectError, setRejectError] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    try {
      const data = await getAdminStudents();
      setAllStudents(data);
      const targetId = searchParams.get('student');
      if (targetId) {
        const found = data.find((s) => s._id === targetId);
        if (found) setSelectedStudent(found);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    setSearchParams({ tab: tabKey });
  };

  const counts = TABS.reduce((acc, tab) => {
    acc[tab.key] = allStudents.filter(
      (s) => s.verification?.status === tab.key
    ).length;
    return acc;
  }, {});

  const visibleStudents = allStudents.filter(
    (s) => s.verification?.status === activeTab
  );

  const syncUpdatedStudent = (updated) => {
    setAllStudents((prev) =>
      prev.map((s) => (s._id === updated._id ? updated : s))
    );
    setSelectedStudent(updated);
  };

  const handleMarkVerified = async () => {
    if (!selectedStudent) return;
    setActionLoading(true);
    try {
      const updated = await updateStudentVerification(selectedStudent._id, {
        status: 'admin_verified',
        remark: 'Profile and uploaded documents verified by administrator.',
      });
      syncUpdatedStudent(updated);
      showToast(`${updated.name} marked as verified.`, 'success');
      setSelectedStudent(null);
    } catch (err) {
      showToast(err.message || 'Verification failed.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = () => {
    setRejectRemark('');
    setRejectError('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectRemark.trim()) {
      setRejectError('A rejection remark is required.');
      return;
    }
    setActionLoading(true);
    try {
      const updated = await updateStudentVerification(selectedStudent._id, {
        status: 'rejected',
        remark: rejectRemark.trim(),
      });
      syncUpdatedStudent(updated);
      showToast(`${updated.name} verification rejected.`, 'success');
      setRejectModalOpen(false);
      setSelectedStudent(null);
    } catch (err) {
      setRejectError(err.message || 'Failed to reject student.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerifyExternal = async (extId) => {
    if (!selectedStudent) return;
    setVerifyingExtId(extId);
    try {
      const updated = await verifyExternalScholarship(selectedStudent._id, extId);
      syncUpdatedStudent(updated);
      showToast('External scholarship verified.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to verify external scholarship.', 'error');
    } finally {
      setVerifyingExtId(null);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-medium text-text">{row.name}</p>
          <p className="text-xs text-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'college',
      header: 'Institution & Course',
      render: (row) => (
        <div>
          <p className="text-text">{row.profile?.education?.college}</p>
          <p className="text-xs text-muted">
            {row.profile?.education?.course} · CGPA {row.profile?.education?.cgpa}
          </p>
        </div>
      ),
    },
    {
      key: 'income',
      header: 'Family Income',
      render: (row) => formatINR(row.profile?.family?.annualIncome),
    },
    {
      key: 'aiChecks',
      header: 'AI Checks',
      render: (row) => {
        const checks = row.verification?.aiChecks || [];
        const mismatches = checks.filter((c) => !c.match).length;
        return mismatches > 0 ? (
          <Badge variant="danger">{mismatches} mismatch</Badge>
        ) : (
          <Badge variant="success">All matched</Badge>
        );
      },
    },
    {
      key: 'updated',
      header: 'Updated',
      render: (row) => (
        <span className="text-xs text-muted">
          {formatDate(row.verification?.updatedAt)}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Button
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          onClick={() => setSelectedStudent(row)}
        >
          Inspect
        </Button>
      ),
    },
  ];

  const statusMeta = selectedStudent
    ? STATUS_BADGE[selectedStudent.verification?.status] || {
        label: selectedStudent.verification?.status,
        variant: 'neutral',
      }
    : null;

  return (
    <AdminLayout>
      <PageHeader
        title="Student Verification"
        subtitle="Review student profiles, OCR AI checks, documents, and external scholarships."
      />

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleTabChange(tab.key)}
              className={`inline-flex items-center gap-2 rounded-[6px] border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? 'border-primary bg-primary-tint text-primary'
                  : 'border-border bg-white text-muted hover:text-text'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-[6px] px-1.5 py-0.5 text-xs ${
                  active
                    ? 'bg-primary text-white'
                    : 'bg-background text-muted'
                }`}
              >
                {counts[tab.key] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingState label="Loading student verification queue..." />
      ) : visibleStudents.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={`No ${TABS.find((t) => t.key === activeTab)?.label.toLowerCase()} students`}
          description="Students in this verification stage will appear here."
        />
      ) : (
        <Table
          columns={columns}
          data={visibleStudents.map((s) => ({ ...s, id: s._id }))}
        />
      )}

      {/* Student Inspection Side Panel */}
      <SidePanel
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || 'Student Verification'}
        subtitle={
          selectedStudent
            ? `${selectedStudent.email} · ${selectedStudent.phone}`
            : ''
        }
        footer={
          selectedStudent && (
            <div className="flex w-full items-center justify-between gap-2">
              {statusMeta && (
                <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
              )}
              <div className="flex items-center gap-2">
                <Button
                  variant="danger"
                  disabled={actionLoading}
                  onClick={openRejectModal}
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
                {selectedStudent.verification?.status !== 'admin_verified' && (
                  <Button
                    variant="primary"
                    disabled={actionLoading}
                    onClick={handleMarkVerified}
                  >
                    {actionLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    Mark verified
                  </Button>
                )}
              </div>
            </div>
          )
        }
      >
        {selectedStudent && (
          <div className="flex flex-col gap-6">
            {selectedStudent.verification?.adminRemark && (
              <div className="rounded-[6px] border border-border bg-background p-3 text-xs">
                <span className="font-semibold text-text">Admin Remark: </span>
                <span className="text-muted">
                  {selectedStudent.verification.adminRemark}
                </span>
              </div>
            )}

            {/* Personal Details */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                Personal Details
              </h3>
              <div className="grid grid-cols-2 gap-3 rounded-[6px] border border-border bg-background p-4 text-sm">
                <div>
                  <p className="text-xs text-muted">Full Name</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.personal.fullName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Date of Birth</p>
                  <p className="font-medium text-text">
                    {formatDate(selectedStudent.profile.personal.dob)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Gender / Category</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.personal.gender} ·{' '}
                    {selectedStudent.profile.personal.category}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">State</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.personal.state}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-muted">Address</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.personal.address}
                  </p>
                </div>
              </div>
            </section>

            {/* Education Details */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                Education Details
              </h3>
              <div className="grid grid-cols-2 gap-3 rounded-[6px] border border-border bg-background p-4 text-sm">
                <div className="col-span-2">
                  <p className="text-xs text-muted">Institution</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.education.college}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Course & Year</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.education.course} (
                    {selectedStudent.profile.education.yearOfStudy})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">CGPA / Roll No.</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.education.cgpa} ·{' '}
                    {selectedStudent.profile.education.rollNumber}
                  </p>
                </div>
              </div>
            </section>

            {/* Family Details */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                Family Details
              </h3>
              <div className="grid grid-cols-2 gap-3 rounded-[6px] border border-border bg-background p-4 text-sm">
                <div>
                  <p className="text-xs text-muted">Father&apos;s Name</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.family.fatherName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Mother&apos;s Name</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.family.motherName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Occupation</p>
                  <p className="font-medium text-text">
                    {selectedStudent.profile.family.occupation}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Annual Income</p>
                  <p className="font-medium text-text">
                    {formatINR(selectedStudent.profile.family.annualIncome)}
                  </p>
                </div>
              </div>
            </section>

            {/* Documents */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                Uploaded Documents
              </h3>
              {selectedStudent.documents.length === 0 ? (
                <p className="text-xs text-muted">No documents uploaded.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {selectedStudent.documents.map((doc) => (
                    <div
                      key={doc._id}
                      className="flex items-center justify-between rounded-[6px] border border-border bg-white px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-text">
                          {doc.docType}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openMockDocumentInNewTab(selectedStudent, doc)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        Open
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* AI Check Table */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                AI Document Cross-Check
              </h3>
              <div className="overflow-x-auto rounded-[6px] border border-border">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-background">
                      <th className="px-3 py-2 font-semibold uppercase text-muted">
                        Field
                      </th>
                      <th className="px-3 py-2 font-semibold uppercase text-muted">
                        Entered
                      </th>
                      <th className="px-3 py-2 font-semibold uppercase text-muted">
                        Found
                      </th>
                      <th className="px-3 py-2 font-semibold uppercase text-muted">
                        Match
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedStudent.verification?.aiChecks || []).map(
                      (check, idx) => (
                        <tr
                          key={`${check.field}_${idx}`}
                          className={`border-b border-border last:border-b-0 ${
                            check.match ? 'bg-white' : 'bg-danger/10 text-danger'
                          }`}
                        >
                          <td className="px-3 py-2 font-medium">{check.field}</td>
                          <td className="px-3 py-2">{check.entered}</td>
                          <td className="px-3 py-2 font-medium">{check.found}</td>
                          <td className="px-3 py-2">
                            {check.match ? (
                              <Badge variant="success">Match</Badge>
                            ) : (
                              <Badge variant="danger">Mismatch</Badge>
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* External Scholarships */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                External Scholarships Declared
              </h3>
              {(selectedStudent.externalScholarships || []).length === 0 ? (
                <p className="text-xs text-muted">
                  No external scholarships declared.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {selectedStudent.externalScholarships.map((ext) => (
                    <div
                      key={ext._id}
                      className="flex items-center justify-between gap-3 rounded-[6px] border border-border bg-white px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-text">{ext.name}</p>
                        <p className="text-xs text-muted">
                          {ext.provider} · {formatINR(ext.amount)}
                        </p>
                      </div>
                      {ext.verified ? (
                        <Badge variant="success">Verified</Badge>
                      ) : (
                        <Button
                          variant="secondary"
                          className="px-3 py-1 text-xs"
                          disabled={verifyingExtId === ext._id}
                          onClick={() => handleVerifyExternal(ext._id)}
                        >
                          {verifyingExtId === ext._id && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          Verify
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </SidePanel>

      {/* Reject Remark Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => !actionLoading && setRejectModalOpen(false)}
        title="Reject Student Verification"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setRejectModalOpen(false)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="reject-student-form"
              variant="danger"
              disabled={actionLoading}
            >
              {actionLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm Rejection
            </Button>
          </>
        }
      >
        <form
          id="reject-student-form"
          onSubmit={handleConfirmReject}
          className="flex flex-col gap-3"
        >
          <p className="text-sm text-muted">
            Provide a clear reason for rejecting{' '}
            <strong className="text-text">{selectedStudent?.name}</strong>.
          </p>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reject-remark" className="text-sm font-medium text-text">
              Rejection Remark (required)
            </label>
            <textarea
              id="reject-remark"
              rows={3}
              value={rejectRemark}
              onChange={(e) => {
                setRejectRemark(e.target.value);
                if (rejectError) setRejectError('');
              }}
              placeholder="e.g., Uploaded income certificate does not match declared family income."
              className={`w-full rounded-[6px] border bg-white px-3 py-2 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none ${
                rejectError ? 'border-danger' : 'border-border'
              }`}
              required
            />
            {rejectError && <p className="text-xs text-danger">{rejectError}</p>}
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}

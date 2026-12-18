import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  Users,
  XCircle,
} from 'lucide-react';
import {
  AdminLayout,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  Modal,
  PageHeader,
  SidePanel,
  Table,
  useToast,
} from '../components';
import {
  decideApplication,
  getScholarshipApplicants,
  getScholarshipById,
  verifyApplication,
} from '../api/admin';
import { formatDate, formatINR, getDaysLeft } from '../utils/format';

const STATUS_BADGE = {
  submitted: { label: 'Submitted', variant: 'neutral' },
  under_review: { label: 'Under Review', variant: 'neutral' },
  verified: { label: 'Verified', variant: 'success' },
  reverification_required: { label: 'Re-verification Required', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

export default function AdminScholarshipDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [scholarship, setScholarship] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedRow, setSelectedRow] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

  const [decisionModal, setDecisionModal] = useState({
    open: false,
    row: null,
    decision: 'approved',
  });
  const [remark, setRemark] = useState('');
  const [remarkError, setRemarkError] = useState('');
  const [submittingDecision, setSubmittingDecision] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sch, apps] = await Promise.all([
        getScholarshipById(id),
        getScholarshipApplicants(id),
      ]);
      setScholarship(sch);
      setApplicants(apps);
    } catch {
      setScholarship(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const deadlinePassed = scholarship ? getDaysLeft(scholarship.deadline) < 0 : false;
  const decisionTooltip = scholarship
    ? `Final decisions open after ${formatDate(scholarship.deadline)}`
    : '';

  const handleVerify = async (row) => {
    setVerifyingId(row.application._id);
    try {
      const updatedApp = await verifyApplication(row.application._id);
      setApplicants((prev) =>
        prev.map((item) =>
          item.application._id === row.application._id
            ? { ...item, application: updatedApp }
            : item
        )
      );
      if (selectedRow?.application._id === row.application._id) {
        setSelectedRow((prev) => ({ ...prev, application: updatedApp }));
      }
      showToast(`Application ${row.application.trackingId} verified.`, 'success');
    } catch (err) {
      showToast(err.message || 'Verification failed.', 'error');
    } finally {
      setVerifyingId(null);
    }
  };

  const openDecisionModal = (row, decision) => {
    setDecisionModal({ open: true, row, decision });
    setRemark('');
    setRemarkError('');
  };

  const handleSubmitDecision = async (e) => {
    e.preventDefault();
    if (!remark.trim()) {
      setRemarkError('A remark is required.');
      return;
    }

    setSubmittingDecision(true);
    try {
      const { row, decision } = decisionModal;
      const updatedApp = await decideApplication(row.application._id, {
        decision,
        remark: remark.trim(),
      });
      setApplicants((prev) =>
        prev.map((item) =>
          item.application._id === row.application._id
            ? { ...item, application: updatedApp }
            : item
        )
      );
      if (selectedRow?.application._id === row.application._id) {
        setSelectedRow((prev) => ({ ...prev, application: updatedApp }));
      }
      showToast(
        `Application ${row.application.trackingId} ${decision}.`,
        'success'
      );
      setDecisionModal({ open: false, row: null, decision: 'approved' });
    } catch (err) {
      setRemarkError(err.message || 'Failed to record decision.');
    } finally {
      setSubmittingDecision(false);
    }
  };

  const columns = [
    {
      key: 'rank',
      header: 'Rank',
      render: (row) => (
        <span className="font-semibold text-text">#{row.estimatedRank}</span>
      ),
    },
    {
      key: 'trackingId',
      header: 'Tracking ID',
      render: (row) => (
        <span className="font-mono text-xs text-text">
          {row.application.trackingId}
        </span>
      ),
    },
    {
      key: 'student',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-medium text-text">{row.student.name}</p>
          <p className="text-xs text-muted">
            {row.student.college} · {row.student.course}
          </p>
        </div>
      ),
    },
    {
      key: 'cgpa',
      header: 'CGPA',
      render: (row) => row.student.cgpa.toFixed(2),
    },
    {
      key: 'income',
      header: 'Income',
      render: (row) => formatINR(row.student.annualIncome),
    },
    {
      key: 'priorityScore',
      header: 'Priority Score',
      render: (row) => (
        <span className="font-medium text-primary">
          {row.priorityScore.toFixed(1)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const badge = STATUS_BADGE[row.application.status] || {
          label: row.application.status,
          variant: 'neutral',
        };
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={badge.variant}>{badge.label}</Badge>
            {row.externallyCovered && (
              <Badge variant="neutral">Externally covered</Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const status = row.application.status;
        const canVerify = ['submitted', 'under_review', 'reverification_required'].includes(status);
        const alreadyDecided = ['approved', 'rejected'].includes(status);
        const decisionDisabled = !deadlinePassed || alreadyDecided;
        const disabledTitle = !deadlinePassed
          ? decisionTooltip
          : alreadyDecided
          ? `Already ${status}`
          : '';

        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="secondary"
              className="px-2.5 py-1 text-xs"
              onClick={() => setSelectedRow(row)}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>

            {canVerify && (
              <Button
                variant="secondary"
                className="px-2.5 py-1 text-xs"
                disabled={verifyingId === row.application._id}
                onClick={() => handleVerify(row)}
              >
                {verifyingId === row.application._id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                )}
                Verify
              </Button>
            )}

            <span title={disabledTitle} className="inline-flex">
              <Button
                variant="primary"
                className="px-2.5 py-1 text-xs"
                disabled={decisionDisabled}
                onClick={() => openDecisionModal(row, 'approved')}
              >
                Approve
              </Button>
            </span>

            <span title={disabledTitle} className="inline-flex">
              <Button
                variant="danger"
                className="px-2.5 py-1 text-xs"
                disabled={decisionDisabled}
                onClick={() => openDecisionModal(row, 'rejected')}
              >
                Reject
              </Button>
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <AdminLayout>
      <div className="mb-4">
        <Link
          to="/admin/scholarships"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Scholarships
        </Link>
      </div>

      {loading ? (
        <LoadingState label="Loading scholarship details..." />
      ) : !scholarship ? (
        <EmptyState
          icon={Users}
          title="Scholarship not found"
          description="The requested scholarship record could not be loaded."
        />
      ) : (
        <>
          <PageHeader
            title={scholarship.name}
            subtitle={scholarship.provider}
            actions={
              <div className="flex items-center gap-2">
                {scholarship.isActive ? (
                  <Badge variant="success">Active</Badge>
                ) : (
                  <Badge variant="neutral">Inactive</Badge>
                )}
                {!deadlinePassed && (
                  <Badge variant="warning">
                    <Clock className="mr-1 h-3 w-3" />
                    Final decisions open after {formatDate(scholarship.deadline)}
                  </Badge>
                )}
              </div>
            }
          />

          {/* Summary Card */}
          <Card className="mb-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-muted">Award Amount</p>
                <p className="mt-1 text-base font-semibold text-text">
                  {formatINR(scholarship.amount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Available Slots</p>
                <p className="mt-1 text-base font-semibold text-text">
                  {scholarship.slots}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Deadline</p>
                <p className="mt-1 text-base font-semibold text-text">
                  {formatDate(scholarship.deadline)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Total Applicants</p>
                <p className="mt-1 text-base font-semibold text-text">
                  {applicants.length}
                </p>
              </div>
            </div>

            {scholarship.description && (
              <p className="mt-4 border-t border-border pt-4 text-sm text-muted">
                {scholarship.description}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-6 border-t border-border pt-4 text-xs text-muted">
              <span>
                Min CGPA:{' '}
                <strong className="text-text">
                  {scholarship.criteria?.minCgpa ?? '-'}
                </strong>
              </span>
              <span>
                Max Income:{' '}
                <strong className="text-text">
                  {formatINR(scholarship.criteria?.maxIncome ?? 0)}
                </strong>
              </span>
              <span>
                Categories:{' '}
                <strong className="text-text">
                  {scholarship.criteria?.categories?.join(', ') || 'All'}
                </strong>
              </span>
            </div>
          </Card>

          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-text">
              Applicants Ranked by Priority
            </h2>
            <span className="text-xs text-muted">
              Re-verification rows are pinned at the top
            </span>
          </div>

          {applicants.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No applicants yet"
              description="Students who apply for this scholarship will appear here ranked by priority score."
            />
          ) : (
            <Table
              columns={columns}
              data={applicants.map((a) => ({ ...a, id: a.application._id }))}
              getRowClassName={(row) =>
                row.application.status === 'reverification_required'
                  ? 'border-l-4 border-l-warning bg-warning/5'
                  : ''
              }
            />
          )}
        </>
      )}

      {/* Applicant Side Panel */}
      <SidePanel
        isOpen={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title={selectedRow?.student?.name || 'Applicant Details'}
        subtitle={
          selectedRow
            ? `Tracking ID: ${selectedRow.application.trackingId}`
            : ''
        }
      >
        {selectedRow && (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                Student Profile
              </h3>
              <div className="grid grid-cols-2 gap-3 rounded-[6px] border border-border bg-background p-4 text-sm">
                <div>
                  <p className="text-xs text-muted">College</p>
                  <p className="font-medium text-text">{selectedRow.student.college}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Course</p>
                  <p className="font-medium text-text">{selectedRow.student.course}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">CGPA</p>
                  <p className="font-medium text-text">
                    {selectedRow.student.cgpa.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Annual Income</p>
                  <p className="font-medium text-text">
                    {formatINR(selectedRow.student.annualIncome)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Category</p>
                  <p className="font-medium text-text">{selectedRow.student.category}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Priority Score</p>
                  <p className="font-medium text-primary">
                    {selectedRow.priorityScore.toFixed(1)} (Rank #{selectedRow.estimatedRank})
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                Application History Timeline
              </h3>
              <div className="flex flex-col gap-3">
                {(selectedRow.application.history || []).map((entry, idx) => {
                  const badge = STATUS_BADGE[entry.status] || {
                    label: entry.status,
                    variant: 'neutral',
                  };
                  return (
                    <div
                      key={`${entry.timestamp}_${idx}`}
                      className="rounded-[6px] border border-border bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                        <span className="text-xs text-muted">{entry.timestamp}</span>
                      </div>
                      <p className="mt-2 text-sm text-text">{entry.remark}</p>
                      <p className="mt-1 text-xs text-muted">By {entry.actor}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </SidePanel>

      {/* Approve / Reject Decision Modal */}
      <Modal
        isOpen={decisionModal.open}
        onClose={() =>
          !submittingDecision &&
          setDecisionModal({ open: false, row: null, decision: 'approved' })
        }
        title={
          decisionModal.decision === 'approved'
            ? 'Approve Application'
            : 'Reject Application'
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() =>
                setDecisionModal({ open: false, row: null, decision: 'approved' })
              }
              disabled={submittingDecision}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="decision-form"
              variant={decisionModal.decision === 'approved' ? 'primary' : 'danger'}
              disabled={submittingDecision}
            >
              {submittingDecision && <Loader2 className="h-4 w-4 animate-spin" />}
              {decisionModal.decision === 'approved' ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Approval
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  Confirm Rejection
                </>
              )}
            </Button>
          </>
        }
      >
        <form id="decision-form" onSubmit={handleSubmitDecision} className="flex flex-col gap-3">
          <p className="text-sm text-muted">
            Recording final decision for{' '}
            <strong className="text-text">
              {decisionModal.row?.student?.name}
            </strong>{' '}
            ({decisionModal.row?.application?.trackingId}).
          </p>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="decision-remark" className="text-sm font-medium text-text">
              Remark (required)
            </label>
            <textarea
              id="decision-remark"
              rows={3}
              value={remark}
              onChange={(e) => {
                setRemark(e.target.value);
                if (remarkError) setRemarkError('');
              }}
              placeholder={
                decisionModal.decision === 'approved'
                  ? 'e.g., Approved under merit-cum-means quota for 2026-27'
                  : 'e.g., Income exceeds scheme ceiling after re-verification'
              }
              className={`w-full rounded-[6px] border bg-white px-3 py-2 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none ${
                remarkError ? 'border-danger' : 'border-border'
              }`}
              required
            />
            {remarkError && <p className="text-xs text-danger">{remarkError}</p>}
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}

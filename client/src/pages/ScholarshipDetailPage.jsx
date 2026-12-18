import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Loader2,
  Users,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  PageHeader,
  StudentLayout,
  useToast,
} from '../components';
import {
  applyToScholarship,
  getMe,
  getMyApplications,
  getScholarshipById,
  subscribeStudentState,
} from '../api/student';
import { DOC_LABEL_MAP } from '../utils/constants';
import {
  CHANCE_VARIANT,
  formatDate,
  formatINR,
  getDaysLeft,
} from '../utils/format';

export default function ScholarshipDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scholarship, setScholarship] = useState(null);
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);

  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [submittedTrackingId, setSubmittedTrackingId] = useState('');
  const [copied, setCopied] = useState(false);

  const loadDetail = useCallback(async () => {
    try {
      setError('');
      const [sch, me, apps] = await Promise.all([
        getScholarshipById(id),
        getMe(),
        getMyApplications(),
      ]);
      setScholarship(sch);
      setUser(me);
      setApplications(apps);
    } catch (err) {
      setError(err.message || 'Unable to load scholarship.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
    return subscribeStudentState(loadDetail);
  }, [loadDetail]);

  const handleApply = async () => {
    setApplyError('');
    setApplying(true);
    try {
      const res = await applyToScholarship({ scholarshipId: id });
      setSubmittedTrackingId(res.trackingId);
      showToast(`Application ${res.trackingId} submitted.`, 'success');
    } catch (err) {
      const msg = err.message || 'Could not submit application.';
      setApplyError(msg);
      showToast(msg, 'error');
    } finally {
      setApplying(false);
    }
  };

  const handleCopyTrackingId = async () => {
    if (!submittedTrackingId) return;
    try {
      await navigator.clipboard.writeText(submittedTrackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading scholarship details...</span>
        </div>
      </StudentLayout>
    );
  }

  if (error || !scholarship) {
    return (
      <StudentLayout>
        <EmptyState
          title="Scholarship not found"
          description={error || 'The requested scholarship could not be found.'}
          action={
            <Button variant="secondary" onClick={() => navigate('/scholarships')}>
              Back to Scholarships
            </Button>
          }
        />
      </StudentLayout>
    );
  }

  const daysLeft = getDaysLeft(scholarship.deadline);
  const deadlinePassed = daysLeft < 0;
  const uploadedDocTypes = new Set((user?.documents || []).map((d) => d.docType));
  const existingApplication = applications.find(
    (app) => app.scholarshipId === scholarship._id || app.scholarship?._id === scholarship._id
  );
  const approvedCount = applications.filter((a) => a.status === 'approved').length;
  const isProfileVerified = ['ai_verified', 'admin_verified'].includes(
    user?.verification?.status
  );
  const isEligible = Boolean(scholarship.eligibility?.eligible);

  let disabledReason = '';
  if (existingApplication) {
    disabledReason = `Already applied. Tracking ID: ${existingApplication.trackingId}`;
  } else if (approvedCount >= 2) {
    disabledReason = 'You already have 2 approved scholarships (maximum limit reached).';
  } else if (deadlinePassed) {
    disabledReason = 'The application deadline for this scholarship has passed.';
  } else if (!isProfileVerified) {
    disabledReason = 'Your profile must be verified before you can apply.';
  } else if (!isEligible) {
    disabledReason = 'You do not meet all eligibility criteria for this scholarship.';
  }

  return (
    <StudentLayout>
      <div className="mb-4">
        <Link
          to="/scholarships"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Scholarships</span>
        </Link>
      </div>

      <PageHeader
        title={scholarship.name}
        subtitle={scholarship.provider}
        actions={
          <span className="text-lg font-semibold text-primary">
            {formatINR(scholarship.amount)}
          </span>
        }
      />

      {/* Metadata strip */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Award Amount
            </p>
            <p className="mt-1 text-base font-semibold text-text">
              {formatINR(scholarship.amount)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Available Slots
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-base font-semibold text-text">
              <Users className="h-4 w-4 text-muted" />
              <span>{scholarship.slots} slots</span>
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Application Deadline
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-base font-semibold text-text">
              <Calendar className="h-4 w-4 text-muted" />
              <span>{formatDate(scholarship.deadline)}</span>
              <span
                className={`text-xs font-medium ${
                  deadlinePassed
                    ? 'text-danger'
                    : daysLeft < 7
                    ? 'text-warning'
                    : 'text-muted'
                }`}
              >
                (
                {deadlinePassed
                  ? 'Deadline passed'
                  : daysLeft === 0
                  ? 'Ends today'
                  : `${daysLeft} days left`}
                )
              </span>
            </p>
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-6">
        {/* About */}
        <Card>
          <h2 className="text-base font-semibold text-text">About</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {scholarship.description}
          </p>
        </Card>

        {/* Required documents */}
        <Card>
          <h2 className="text-base font-semibold text-text">Required documents</h2>
          <ul className="mt-3 divide-y divide-border">
            {(scholarship.requiredDocs || []).map((docType) => {
              const hasDoc = uploadedDocTypes.has(docType);
              return (
                <li
                  key={docType}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    {hasDoc ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-muted" />
                    )}
                    <span className="text-text">
                      {DOC_LABEL_MAP[docType] || docType}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      hasDoc ? 'text-success' : 'text-muted'
                    }`}
                  >
                    {hasDoc ? 'Uploaded' : 'Not uploaded'}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Your eligibility */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-text">Your eligibility</h2>
            <Badge variant={isEligible ? 'success' : 'danger'}>
              {isEligible ? 'Eligible' : 'Not eligible'}
            </Badge>
          </div>
          <ul className="mt-3 divide-y divide-border">
            {(scholarship.eligibility?.reasons || []).map((reason, idx) => (
              <li key={idx} className="flex items-start gap-2.5 py-2.5 text-sm">
                {reason.passed ? (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                ) : (
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                )}
                <div>
                  <p className="font-medium text-text">{reason.criterion}</p>
                  <p className="text-xs text-muted">{reason.message}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        {/* Your chances */}
        <Card>
          <h2 className="text-base font-semibold text-text">Your chances</h2>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Badge variant={CHANCE_VARIANT[scholarship.chance] || 'neutral'}>
              {scholarship.chance} chance
            </Badge>
            <span className="text-sm font-medium text-text">
              Estimated rank #{scholarship.estimatedRank}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-muted">
            Ranked by marks and family income across eligible applicants.
          </p>
        </Card>

        {/* Bottom Left Apply Button */}
        <div className="flex flex-col items-start gap-2 pt-1">
          <Button
            disabled={Boolean(disabledReason) || applying}
            onClick={handleApply}
          >
            {applying && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {existingApplication
                ? 'Applied'
                : applying
                ? 'Submitting...'
                : 'Apply for Scholarship'}
            </span>
          </Button>
          {disabledReason && (
            <p className="text-xs text-muted">{disabledReason}</p>
          )}
          {applyError && <p className="text-xs text-danger">{applyError}</p>}
        </div>
      </div>

      {/* Application Submitted Modal */}
      <Modal
        isOpen={Boolean(submittedTrackingId)}
        onClose={() => setSubmittedTrackingId('')}
        title="Application submitted"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setSubmittedTrackingId('')}
            >
              Close
            </Button>
            <Button
              onClick={() =>
                navigate('/status', {
                  state: { trackingId: submittedTrackingId },
                })
              }
            >
              Track application
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          Your application for{' '}
          <span className="font-medium text-text">{scholarship.name}</span> has
          been submitted. Save your tracking ID for reference.
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-[6px] border border-border bg-background px-4 py-3">
          <span className="font-mono text-xl font-semibold tracking-wider text-primary sm:text-2xl">
            {submittedTrackingId}
          </span>
          <Button variant="secondary" onClick={handleCopyTrackingId}>
            {copied ? (
              <>
                <Check className="h-4 w-4 text-success" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>
      </Modal>
    </StudentLayout>
  );
}

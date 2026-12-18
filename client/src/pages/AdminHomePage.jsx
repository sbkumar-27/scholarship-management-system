import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import {
  AdminLayout,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  PageHeader,
  Table,
} from '../components';
import {
  getAdminStats,
  getAttentionStudents,
  getStoredAdminUser,
} from '../api/admin';
import { formatDate, getInitials } from '../utils/format';

export default function AdminHomePage() {
  const navigate = useNavigate();
  const [admin] = useState(() => getStoredAdminUser());
  const [stats, setStats] = useState(null);
  const [attentionRows, setAttentionRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([getAdminStats(), getAttentionStudents()])
      .then(([statsData, attentionData]) => {
        if (!mounted) return;
        setStats(statsData);
        setAttentionRows(attentionData);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const statCards = [
    {
      label: 'Students pending verification',
      value: stats?.pendingStudents ?? 0,
      icon: Clock,
      to: '/admin/verification?tab=pending',
      tone: 'text-muted',
    },
    {
      label: 'AI-flagged students',
      value: stats?.flaggedStudents ?? 0,
      icon: ShieldAlert,
      to: '/admin/verification?tab=ai_flagged',
      tone: 'text-danger',
    },
    {
      label: 'Applications to verify',
      value: stats?.applicationsToVerify ?? 0,
      icon: ClipboardCheck,
      to: '/admin/scholarships',
      tone: 'text-warning',
    },
    {
      label: 'Ready for final decision',
      value: stats?.readyForDecision ?? 0,
      icon: CheckCircle2,
      to: '/admin/scholarships',
      tone: 'text-primary',
    },
  ];

  const columns = [
    {
      key: 'student',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-medium text-text">{row.name}</p>
          <p className="text-xs text-muted">{row.profile?.education?.college}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Attention Reason',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          {row.reverificationRequested && (
            <Badge variant="warning">Re-verification requested</Badge>
          )}
          {row.verification?.status === 'ai_flagged' && (
            <Badge variant="danger">AI Flagged</Badge>
          )}
          {!row.reverificationRequested && row.verification?.status === 'pending' && (
            <Badge variant="neutral">Pending verification</Badge>
          )}
        </div>
      ),
    },
    {
      key: 'remark',
      header: 'Notes',
      render: (row) => (
        <span className="text-xs text-muted">
          {row.verification?.adminRemark || 'Awaiting initial document review'}
        </span>
      ),
    },
    {
      key: 'updatedAt',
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
          onClick={() =>
            navigate(`/admin/verification?tab=${row.verification?.status || 'pending'}&student=${row._id}`)
          }
        >
          Review
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Admin Home"
        subtitle="Overview of student verification and scholarship decisions."
      />

      {/* Wide Banner Card */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-primary-tint text-sm font-semibold text-primary">
              {getInitials(admin?.name)}
            </div>
            <div>
              <h2 className="text-base font-semibold text-text">{admin?.name}</h2>
              <p className="text-sm text-muted">{admin?.designation}</p>
              <p className="text-xs text-muted">{admin?.email}</p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => navigate('/admin/verification')}
          >
            Open Verification Queue
          </Button>
        </div>
      </Card>

      {loading ? (
        <LoadingState label="Loading dashboard metrics..." />
      ) : (
        <>
          {/* 4 Stat Cards */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card
                  key={stat.label}
                  onClick={() => navigate(stat.to)}
                  className="cursor-pointer transition-colors hover:border-primary"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted">
                      {stat.label}
                    </span>
                    <Icon className={`h-4 w-4 ${stat.tone}`} />
                  </div>
                  <p className="mt-3 text-2xl font-semibold text-text">
                    {stat.value}
                  </p>
                </Card>
              );
            })}
          </div>

          {/* Needs Attention Table */}
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              <h2 className="text-base font-semibold text-text">Needs attention</h2>
            </div>
            <span className="text-xs text-muted">
              Re-verification requests and AI-flagged students prioritised
            </span>
          </div>

          {attentionRows.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="All caught up"
              description="No students currently require re-verification or manual review."
            />
          ) : (
            <Table
              columns={columns}
              data={attentionRows.map((r) => ({ ...r, id: r._id }))}
              emptyMessage="No students need attention right now."
            />
          )}
        </>
      )}
    </AdminLayout>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, ClipboardList, Loader2, X } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  StudentLayout,
  Table,
} from '../components';
import { getMyApplications, subscribeStudentState } from '../api/student';
import {
  APPLICATION_STATUS_META,
  formatDate,
  formatDateTime,
  formatINR,
} from '../utils/format';

export default function StatusPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const loadApplications = useCallback(async () => {
    try {
      const list = await getMyApplications();
      setApplications(list);

      const targetTrackingId = location.state?.trackingId;
      if (targetTrackingId) {
        const matched = list.find((a) => a.trackingId === targetTrackingId);
        if (matched) {
          setSelectedId(matched._id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [location.state?.trackingId]);

  useEffect(() => {
    loadApplications();
    return subscribeStudentState(loadApplications);
  }, [loadApplications]);

  const selectedApp = applications.find((a) => a._id === selectedId) || null;

  const columns = [
    {
      key: 'trackingId',
      header: 'Tracking ID',
      render: (row) => (
        <span className="font-mono text-xs font-medium text-text">
          {row.trackingId}
        </span>
      ),
    },
    {
      key: 'scholarship',
      header: 'Scholarship',
      render: (row) => (
        <div>
          <p className="font-medium text-text">
            {row.scholarship?.name || 'Scholarship'}
          </p>
          {row.scholarship?.provider && (
            <p className="text-xs text-muted">{row.scholarship.provider}</p>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Applied on',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-muted">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const meta =
          APPLICATION_STATUS_META[row.status] || APPLICATION_STATUS_META.submitted;
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
  ];

  return (
    <StudentLayout>
      <PageHeader
        title="Status Tracking"
        subtitle="Click any application row to view its verification timeline and remarks."
      />

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading applications...</span>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications submitted yet"
          description="Browse eligible scholarships and submit an application to track its progress here."
          action={
            <Button onClick={() => navigate('/scholarships')}>
              Browse scholarships
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className={selectedApp ? 'lg:col-span-2' : 'lg:col-span-3'}>
            <Table
              columns={columns}
              data={applications}
              selectedRowId={selectedId}
              onRowClick={(row) =>
                setSelectedId((prev) => (prev === row._id ? null : row._id))
              }
            />
          </div>

          {selectedApp && (
            <div className="lg:col-span-1">
              <Card>
                <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium text-primary">
                      {selectedApp.trackingId}
                    </p>
                    <h2 className="mt-1 text-sm font-semibold text-text">
                      {selectedApp.scholarship?.name || 'Scholarship'}
                    </h2>
                    {selectedApp.scholarship?.amount && (
                      <p className="mt-0.5 text-xs text-muted">
                        Award: {formatINR(selectedApp.scholarship.amount)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Close detail panel"
                    onClick={() => setSelectedId(null)}
                    className="rounded-[6px] p-1 text-muted hover:bg-background hover:text-text"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Current status</span>
                  <Badge
                    variant={
                      (
                        APPLICATION_STATUS_META[selectedApp.status] ||
                        APPLICATION_STATUS_META.submitted
                      ).variant
                    }
                  >
                    {
                      (
                        APPLICATION_STATUS_META[selectedApp.status] ||
                        APPLICATION_STATUS_META.submitted
                      ).label
                    }
                  </Badge>
                </div>

                {selectedApp.status === 'reverification_required' && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-[6px] border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                      You changed details this scholarship depends on. An admin
                      will re-check them.
                    </p>
                  </div>
                )}

                <div className="mt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Application Timeline
                  </h3>
                  <ol className="mt-3 space-y-4 border-l border-border pl-4">
                    {(selectedApp.history || []).map((entry, idx) => {
                      const entryMeta =
                        APPLICATION_STATUS_META[entry.status] ||
                        APPLICATION_STATUS_META.submitted;
                      return (
                        <li key={idx} className="relative">
                          <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border border-primary bg-primary-tint" />
                          <p className="text-xs font-semibold text-text">
                            {entryMeta.label}
                          </p>
                          <p className="text-[11px] text-muted">
                            {formatDateTime(entry.date)}
                          </p>
                          {entry.note && (
                            <p className="mt-1 text-xs text-muted">{entry.note}</p>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="mt-5 border-t border-border pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Admin Remark
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-text">
                    {selectedApp.adminRemark || 'No admin remark yet.'}
                  </p>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </StudentLayout>
  );
}

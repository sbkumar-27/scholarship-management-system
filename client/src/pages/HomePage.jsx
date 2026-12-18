import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, Bell, Clock, Loader2 } from 'lucide-react';
import { Badge, Button, Card, EmptyState, PageHeader, StudentLayout } from '../components';
import {
  getMe,
  getMyApplications,
  getNotifications,
  getScholarships,
  markNotificationRead,
  subscribeStudentState,
} from '../api/student';
import {
  CHANCE_VARIANT,
  formatINR,
  formatYear,
  getDaysLeft,
  getInitials,
  timeAgo,
  VERIFICATION_META,
} from '../utils/format';

export default function HomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [eligibleScholarships, setEligibleScholarships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const loadDashboard = useCallback(async () => {
    try {
      const [me, eligible, apps, notifs] = await Promise.all([
        getMe(),
        getScholarships('eligible'),
        getMyApplications(),
        getNotifications(),
      ]);
      setUser(me);
      setEligibleScholarships(eligible);
      setApplications(apps);
      setNotifications(notifs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    return subscribeStudentState(loadDashboard);
  }, [loadDashboard]);

  if (loading) {
    return (
      <StudentLayout>
        <PageHeader title="Home" subtitle="Student dashboard overview." />
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading dashboard...</span>
        </div>
      </StudentLayout>
    );
  }

  const verificationMeta =
    VERIFICATION_META[user?.verification?.status] || VERIFICATION_META.incomplete;
  const approvedCount = applications.filter((a) => a.status === 'approved').length;
  const bestMatches = eligibleScholarships.slice(0, 3);
  const recentActivity = notifications.slice(0, 3);

  const handleActivityClick = async (item) => {
    if (!item.read) {
      await markNotificationRead(item._id);
    }
    navigate(item.link || '/status');
  };

  return (
    <StudentLayout>
      <PageHeader
        title="Home"
        subtitle="Overview of your eligibility, active applications, and updates."
        actions={
          !user?.onboardingComplete && (
            <Button onClick={() => navigate('/onboarding')}>
              Complete Onboarding
            </Button>
          )
        }
      />

      {/* Wide Banner Card */}
      <Card className="mb-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-primary-tint text-sm font-semibold text-primary">
              {getInitials(user?.name)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-text">
                {user?.name || 'Student'}
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                {user?.profile?.education?.college || 'College not set'}
                {user?.profile?.education?.course
                  ? ` · ${user.profile.education.course}`
                  : ''}
                {user?.profile?.education?.year
                  ? ` · ${formatYear(user.profile.education.year)}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <Badge variant={verificationMeta.variant}>{verificationMeta.label}</Badge>
          </div>
        </div>
      </Card>

      {/* 3 Stat Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Eligible scholarships
          </p>
          <p className="mt-2 text-2xl font-semibold text-text">
            {eligibleScholarships.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Applications
          </p>
          <p className="mt-2 text-2xl font-semibold text-text">
            {applications.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Approved
          </p>
          <p className="mt-2 text-2xl font-semibold text-text">
            {approvedCount} <span className="text-sm font-normal text-muted">of 2</span>
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Best matches for you */}
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-text">Best matches for you</h2>
            <Link
              to="/scholarships"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {bestMatches.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No eligible scholarships found"
              description="Complete your profile or review all available schemes to check criteria."
              action={
                <Button variant="secondary" onClick={() => navigate('/scholarships')}>
                  Browse scholarships
                </Button>
              }
            />
          ) : (
            <div className="flex flex-col gap-3">
              {bestMatches.map((item) => {
                const daysLeft = getDaysLeft(item.deadline);
                const isUrgent = daysLeft >= 0 && daysLeft < 7;
                return (
                  <Link
                    key={item._id}
                    to={`/scholarships/${item._id}`}
                    className="block rounded-[6px] border border-border bg-white p-4 transition-colors hover:border-primary"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-text">{item.name}</h3>
                        <p className="mt-0.5 text-xs text-muted">{item.provider}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant={CHANCE_VARIANT[item.chance] || 'neutral'}>
                          {item.chance} chance
                        </Badge>
                        <span className="text-sm font-semibold text-primary">
                          {formatINR(item.amount)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
                      <span>
                        Estimated rank #{item.estimatedRank} · {item.slots} slots
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 ${
                          isUrgent ? 'font-medium text-warning' : ''
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {daysLeft < 0
                          ? 'Deadline passed'
                          : daysLeft === 0
                          ? 'Ends today'
                          : `${daysLeft} days left`}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent activity */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-text">Recent activity</h2>
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No recent activity"
              description="Updates on your verification and applications will appear here."
            />
          ) : (
            <Card className="p-0">
              <ul className="divide-y divide-border">
                {recentActivity.map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => handleActivityClick(item)}
                      className="flex w-full items-start gap-2.5 p-4 text-left transition-colors hover:bg-background"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          item.read ? 'bg-border' : 'bg-primary'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs leading-relaxed text-text">
                          {item.message}
                        </p>
                        <p className="mt-1 text-[11px] text-muted">
                          {timeAgo(item.createdAt)}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>
      </div>
    </StudentLayout>
  );
}

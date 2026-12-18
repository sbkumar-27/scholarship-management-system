import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Clock, Loader2, Search } from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  PageHeader,
  StudentLayout,
} from '../components';
import { getScholarships, subscribeStudentState } from '../api/student';
import { CHANCE_VARIANT, formatINR, getDaysLeft } from '../utils/format';

export default function ScholarshipsPage() {
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('eligible');
  const [search, setSearch] = useState('');
  const [eligibleList, setEligibleList] = useState([]);
  const [allList, setAllList] = useState([]);

  const loadScholarships = useCallback(async () => {
    try {
      const [eligible, all] = await Promise.all([
        getScholarships('eligible'),
        getScholarships('all'),
      ]);
      setEligibleList(eligible);
      setAllList(all);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadScholarships();
    return subscribeStudentState(loadScholarships);
  }, [loadScholarships]);

  const activeList = tab === 'eligible' ? eligibleList : allList;

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeList;
    return activeList.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.provider.toLowerCase().includes(q)
    );
  }, [activeList, search]);

  return (
    <StudentLayout>
      <PageHeader
        title="Scholarships"
        subtitle="Explore scholarships matched to your academic and family profile."
      />

      {/* Search & Tabs */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-[6px] border border-border bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('eligible')}
            className={`rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === 'eligible'
                ? 'bg-primary text-white'
                : 'text-muted hover:text-text'
            }`}
          >
            Eligible ({eligibleList.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === 'all'
                ? 'bg-primary text-white'
                : 'text-muted hover:text-text'
            }`}
          >
            All ({allList.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or provider..."
            className="w-full rounded-[6px] border border-border bg-white py-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading scholarships...</span>
        </div>
      ) : filteredList.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No scholarships match your filter"
          description={
            search
              ? 'Try adjusting your search keywords or switching tabs.'
              : 'No scholarships are currently listed in this tab.'
          }
          action={
            search ? (
              <Button variant="secondary" onClick={() => setSearch('')}>
                Clear search
              </Button>
            ) : tab === 'eligible' && allList.length > 0 ? (
              <Button variant="secondary" onClick={() => setTab('all')}>
                View all scholarships
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredList.map((item) => {
            const isEligible = item.eligibility?.eligible;
            const daysLeft = getDaysLeft(item.deadline);
            const isUrgent = daysLeft >= 0 && daysLeft < 7;
            const isExpired = daysLeft < 0;
            const mutedCard = tab === 'all' && !isEligible;

            return (
              <Link
                key={item._id}
                to={`/scholarships/${item._id}`}
                className={`flex flex-col justify-between rounded-[6px] border border-border p-5 transition-colors hover:border-primary ${
                  mutedCard ? 'bg-background/80 opacity-75' : 'bg-white'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold leading-snug text-text">
                      {item.name}
                    </h3>
                    {mutedCard ? (
                      <Badge variant="neutral" className="shrink-0">
                        Not eligible
                      </Badge>
                    ) : (
                      <Badge
                        variant={CHANCE_VARIANT[item.chance] || 'neutral'}
                        className="shrink-0"
                      >
                        {item.chance}
                      </Badge>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-muted">{item.provider}</p>

                  <p className="mt-4 text-lg font-semibold text-primary">
                    {formatINR(item.amount)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                  <span className="text-muted">
                    Estimated rank #{item.estimatedRank} · {item.slots} slots
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      isExpired
                        ? 'text-muted'
                        : isUrgent
                        ? 'font-medium text-warning'
                        : 'text-muted'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {isExpired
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
    </StudentLayout>
  );
}

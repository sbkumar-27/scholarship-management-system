import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  AdminLayout,
  Badge,
  Button,
  EmptyState,
  Input,
  LoadingState,
  Modal,
  PageHeader,
  Table,
  useToast,
} from '../components';
import {
  createScholarship,
  deleteScholarship,
  getScholarships,
  updateScholarship,
} from '../api/admin';
import { CRITERIA_OPTIONS } from '../utils/constants';
import { formatDate, formatINR, getDaysLeft } from '../utils/format';

const EMPTY_FORM = {
  name: '',
  provider: '',
  amount: '',
  slots: '',
  deadline: '',
  description: '',
  isActive: true,
  criteria: {
    minCgpa: '',
    maxIncome: '',
    categories: [],
    genders: [],
    courses: [],
    states: [],
  },
  requiredDocs: [],
};

function MultiSelectChips({ label, options, selected, onChange }) {
  const toggle = (item) => {
    if (selected.includes(item)) {
      onChange(selected.filter((x) => x !== item));
    } else {
      onChange([...selected, item]);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-text">{label}</span>
        <span className="text-xs text-muted">{selected.length} selected</span>
      </div>
      <div className="flex flex-wrap gap-1.5 rounded-[6px] border border-border bg-background p-2.5">
        {options.map((item) => {
          const active = selected.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggle(item)}
              className={`rounded-[6px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-primary bg-primary-tint text-primary'
                  : 'border-border bg-white text-muted hover:text-text'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminScholarshipsPage() {
  const { showToast } = useToast();
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadScholarships = async () => {
    setLoading(true);
    try {
      const data = await getScholarships();
      setScholarships(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScholarships();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return scholarships;
    return scholarships.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.provider.toLowerCase().includes(q)
    );
  }, [scholarships, search]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (sch) => {
    setEditingId(sch._id);
    setForm({
      name: sch.name || '',
      provider: sch.provider || '',
      amount: String(sch.amount ?? ''),
      slots: String(sch.slots ?? ''),
      deadline: sch.deadline || '',
      description: sch.description || '',
      isActive: Boolean(sch.isActive),
      criteria: {
        minCgpa: String(sch.criteria?.minCgpa ?? ''),
        maxIncome: String(sch.criteria?.maxIncome ?? ''),
        categories: sch.criteria?.categories || [],
        genders: sch.criteria?.genders || [],
        courses: sch.criteria?.courses || [],
        states: sch.criteria?.states || [],
      },
      requiredDocs: sch.requiredDocs || [],
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.provider.trim() || !form.amount || !form.slots || !form.deadline) {
      setFormError('Please fill in name, provider, amount, slots, and deadline.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateScholarship(editingId, form);
        setScholarships((prev) =>
          prev.map((s) => (s._id === editingId ? { ...updated, applicantsCount: s.applicantsCount } : s))
        );
        showToast('Scholarship updated.', 'success');
      } else {
        const created = await createScholarship(form);
        setScholarships((prev) => [created, ...prev]);
        showToast('Scholarship created.', 'success');
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || 'Unable to save scholarship.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteScholarship(deleteTarget._id);
      setScholarships((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      showToast(`Deleted "${deleteTarget.name}".`, 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete scholarship.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Scholarship',
      render: (row) => (
        <Link
          to={`/admin/scholarships/${row._id}`}
          className="font-medium text-primary hover:underline"
        >
          {row.name}
        </Link>
      ),
    },
    {
      key: 'provider',
      header: 'Provider',
      render: (row) => <span className="text-muted">{row.provider}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => <span className="font-medium">{formatINR(row.amount)}</span>,
    },
    {
      key: 'slots',
      header: 'Slots',
      render: (row) => row.slots,
    },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (row) => {
        const days = getDaysLeft(row.deadline);
        return (
          <div>
            <p className="text-text">{formatDate(row.deadline)}</p>
            <p className={`text-xs ${days < 0 ? 'text-muted' : days <= 7 ? 'text-warning' : 'text-muted'}`}>
              {days < 0 ? `Closed ${Math.abs(days)}d ago` : days === 0 ? 'Closes today' : `${days} days left`}
            </p>
          </div>
        );
      },
    },
    {
      key: 'applicantsCount',
      header: 'Applicants',
      render: (row) => row.applicantsCount ?? 0,
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) =>
        row.isActive ? (
          <Badge variant="success">Active</Badge>
        ) : (
          <Badge variant="neutral">Inactive</Badge>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Link
            to={`/admin/scholarships/${row._id}`}
            title="View applicants"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-white text-muted hover:bg-primary-tint hover:text-primary"
          >
            <Eye className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => openEditModal(row)}
            title="Edit scholarship"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-white text-muted hover:bg-primary-tint hover:text-primary"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            title="Delete scholarship"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-white text-muted hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Scholarships"
        subtitle="Create, edit, and manage scholarship schemes and applicant rankings."
        actions={
          <Button onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Add scholarship
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by scholarship or provider..."
            className="w-full rounded-[6px] border border-border bg-white py-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </div>
        <span className="text-xs text-muted">
          Showing {filtered.length} of {scholarships.length} scholarships
        </span>
      </div>

      {loading ? (
        <LoadingState label="Loading scholarships..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Award}
          title={search ? 'No matching scholarships' : 'No scholarships yet'}
          description={
            search
              ? 'Try adjusting your search query.'
              : 'Add your first scholarship scheme to start accepting applications.'
          }
          action={
            !search && (
              <Button onClick={openAddModal}>
                <Plus className="h-4 w-4" />
                Add scholarship
              </Button>
            )
          }
        />
      ) : (
        <Table
          columns={columns}
          data={filtered.map((s) => ({ ...s, id: s._id }))}
        />
      )}

      {/* Add / Edit Scholarship Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editingId ? 'Edit Scholarship' : 'Add Scholarship'}
        size="xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setFormOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" form="scholarship-form" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? 'Save Changes' : 'Create Scholarship'}
            </Button>
          </>
        }
      >
        <form id="scholarship-form" onSubmit={handleSave} className="flex flex-col gap-4">
          {formError && (
            <div className="rounded-[6px] border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="sch-name"
              label="Scholarship Name"
              placeholder="Post-Matric Merit-cum-Means Scholarship"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <Input
              id="sch-provider"
              label="Provider / Department"
              placeholder="Directorate of Higher Education"
              value={form.provider}
              onChange={(e) => setForm((p) => ({ ...p, provider: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              id="sch-amount"
              label="Amount (₹)"
              type="number"
              min="0"
              placeholder="50000"
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              required
            />
            <Input
              id="sch-slots"
              label="Slots"
              type="number"
              min="1"
              placeholder="25"
              value={form.slots}
              onChange={(e) => setForm((p) => ({ ...p, slots: e.target.value }))}
              required
            />
            <Input
              id="sch-deadline"
              label="Application Deadline"
              type="date"
              value={form.deadline}
              onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sch-desc" className="text-sm font-medium text-text">
              Description
            </label>
            <textarea
              id="sch-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Eligibility overview and disbursement terms..."
              className="w-full rounded-[6px] border border-border bg-white px-3 py-2 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="sch-cgpa"
              label="Minimum CGPA"
              type="number"
              step="0.1"
              min="0"
              max="10"
              placeholder="7.5"
              value={form.criteria.minCgpa}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  criteria: { ...p.criteria, minCgpa: e.target.value },
                }))
              }
            />
            <Input
              id="sch-income"
              label="Maximum Annual Family Income (₹)"
              type="number"
              min="0"
              placeholder="300000"
              value={form.criteria.maxIncome}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  criteria: { ...p.criteria, maxIncome: e.target.value },
                }))
              }
            />
          </div>

          <MultiSelectChips
            label="Eligible Categories"
            options={CRITERIA_OPTIONS.categories}
            selected={form.criteria.categories}
            onChange={(categories) =>
              setForm((p) => ({ ...p, criteria: { ...p.criteria, categories } }))
            }
          />

          <MultiSelectChips
            label="Eligible Genders"
            options={CRITERIA_OPTIONS.genders}
            selected={form.criteria.genders}
            onChange={(genders) =>
              setForm((p) => ({ ...p, criteria: { ...p.criteria, genders } }))
            }
          />

          <MultiSelectChips
            label="Eligible Courses"
            options={CRITERIA_OPTIONS.courses}
            selected={form.criteria.courses}
            onChange={(courses) =>
              setForm((p) => ({ ...p, criteria: { ...p.criteria, courses } }))
            }
          />

          <MultiSelectChips
            label="Eligible States"
            options={CRITERIA_OPTIONS.states}
            selected={form.criteria.states}
            onChange={(states) =>
              setForm((p) => ({ ...p, criteria: { ...p.criteria, states } }))
            }
          />

          <MultiSelectChips
            label="Required Documents"
            options={CRITERIA_OPTIONS.requiredDocs}
            selected={form.requiredDocs}
            onChange={(requiredDocs) => setForm((p) => ({ ...p, requiredDocs }))}
          />

          <label className="flex cursor-pointer items-center gap-2 text-sm text-text">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              className="h-4 w-4 rounded border-border accent-primary"
            />
            <span>Active (visible to eligible students)</span>
          </label>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Scholarship"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              disabled={deleting}
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-text">
          Are you sure you want to delete{' '}
          <span className="font-semibold">{deleteTarget?.name}</span>? This action
          cannot be undone.
        </p>
      </Modal>
    </AdminLayout>
  );
}

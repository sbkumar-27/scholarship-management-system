import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogOut, Pencil } from 'lucide-react';
import {
  AdminLayout,
  Button,
  Card,
  Input,
  Modal,
  PageHeader,
  useToast,
} from '../components';
import {
  getStoredAdminUser,
  logoutAdmin,
  updateCurrentAdmin,
} from '../api/admin';
import { getInitials } from '../utils/format';

export default function AdminProfilePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [admin, setAdmin] = useState(() => getStoredAdminUser());

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({
    name: admin.name || '',
    phone: admin.phone || '',
    designation: admin.designation || '',
    address: admin.address || '',
  });
  const [saving, setSaving] = useState(false);

  const openEdit = () => {
    setForm({
      name: admin.name || '',
      phone: admin.phone || '',
      designation: admin.designation || '',
      address: admin.address || '',
    });
    setEditOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateCurrentAdmin(form);
      setAdmin(updated);
      showToast('Profile updated.', 'success');
      setEditOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    showToast('Signed out.', 'info');
    navigate('/admin/login');
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Admin Profile"
        subtitle="Manage your administrator account details."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
            <Button onClick={openEdit}>
              <Pencil className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>
        }
      />

      <Card className="max-w-2xl">
        <div className="flex items-center gap-4 border-b border-border pb-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-border bg-primary-tint text-base font-semibold text-primary">
            {getInitials(admin.name)}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-text">{admin.name}</h2>
            <p className="text-sm text-muted">{admin.designation}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Full Name
            </p>
            <p className="mt-1 text-sm text-text">{admin.name}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Email Address
            </p>
            <p className="mt-1 text-sm text-text">{admin.email}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Phone Number
            </p>
            <p className="mt-1 text-sm text-text">{admin.phone}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Designation
            </p>
            <p className="mt-1 text-sm text-text">{admin.designation}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Office Address
            </p>
            <p className="mt-1 text-sm text-text">{admin.address || '-'}</p>
          </div>
        </div>
      </Card>

      <Modal
        isOpen={editOpen}
        onClose={() => !saving && setEditOpen(false)}
        title="Edit Admin Profile"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setEditOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" form="admin-profile-form" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </>
        }
      >
        <form
          id="admin-profile-form"
          onSubmit={handleSave}
          className="flex flex-col gap-3.5"
        >
          <Input
            id="profile-name"
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <Input
            id="profile-phone"
            label="Phone Number"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            required
          />
          <Input
            id="profile-designation"
            label="Designation"
            value={form.designation}
            onChange={(e) =>
              setForm((p) => ({ ...p, designation: e.target.value }))
            }
            required
          />
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-address"
              className="text-sm font-medium text-text"
            >
              Office Address
            </label>
            <textarea
              id="profile-address"
              rows={2}
              value={form.address}
              onChange={(e) =>
                setForm((p) => ({ ...p, address: e.target.value }))
              }
              className="w-full rounded-[6px] border border-border bg-white px-3 py-2 text-sm text-text focus:border-primary focus:outline-none"
            />
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}

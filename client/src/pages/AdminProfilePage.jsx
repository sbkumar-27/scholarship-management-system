import React from 'react';
import { AdminLayout, PageHeader, Card } from '../components';

export default function AdminProfilePage() {
  return (
    <AdminLayout>
      <PageHeader title="Admin Profile" subtitle="Manage administrator account." />
      <Card>
        <p className="text-sm text-muted">Admin profile placeholder.</p>
      </Card>
    </AdminLayout>
  );
}

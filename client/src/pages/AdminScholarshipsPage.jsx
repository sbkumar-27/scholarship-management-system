import React from 'react';
import { AdminLayout, PageHeader, Card } from '../components';

export default function AdminScholarshipsPage() {
  return (
    <AdminLayout>
      <PageHeader title="Scholarships" subtitle="Manage scholarship programs." />
      <Card>
        <p className="text-sm text-muted">Admin scholarships placeholder.</p>
      </Card>
    </AdminLayout>
  );
}

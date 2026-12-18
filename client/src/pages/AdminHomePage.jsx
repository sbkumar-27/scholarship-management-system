import React from 'react';
import { AdminLayout, PageHeader, Card } from '../components';

export default function AdminHomePage() {
  return (
    <AdminLayout>
      <PageHeader title="Admin Home" subtitle="Administration overview." />
      <Card>
        <p className="text-sm text-muted">Admin home placeholder.</p>
      </Card>
    </AdminLayout>
  );
}

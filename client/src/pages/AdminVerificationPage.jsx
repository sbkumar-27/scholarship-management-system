import React from 'react';
import { AdminLayout, PageHeader, Card } from '../components';

export default function AdminVerificationPage() {
  return (
    <AdminLayout>
      <PageHeader
        title="Student Verification"
        subtitle="Review and verify student documents."
      />
      <Card>
        <p className="text-sm text-muted">Student verification placeholder.</p>
      </Card>
    </AdminLayout>
  );
}

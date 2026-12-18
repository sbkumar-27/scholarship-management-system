import React from 'react';
import { StudentLayout, PageHeader, Card } from '../components';

export default function StatusPage() {
  return (
    <StudentLayout>
      <PageHeader
        title="Status Tracking"
        subtitle="Track your submitted scholarship applications."
      />
      <Card>
        <p className="text-sm text-muted">Application status tracking placeholder.</p>
      </Card>
    </StudentLayout>
  );
}

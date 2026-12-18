import React from 'react';
import { StudentLayout, PageHeader, Card } from '../components';

export default function ScholarshipsPage() {
  return (
    <StudentLayout>
      <PageHeader title="Scholarships" subtitle="Browse available scholarships." />
      <Card>
        <p className="text-sm text-muted">Scholarships list placeholder.</p>
      </Card>
    </StudentLayout>
  );
}

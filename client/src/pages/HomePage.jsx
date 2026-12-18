import React from 'react';
import { StudentLayout, PageHeader, Card } from '../components';

export default function HomePage() {
  return (
    <StudentLayout>
      <PageHeader title="Home" subtitle="Student dashboard overview." />
      <Card>
        <p className="text-sm text-muted">Student home placeholder.</p>
      </Card>
    </StudentLayout>
  );
}

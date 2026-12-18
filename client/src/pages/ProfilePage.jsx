import React from 'react';
import { StudentLayout, PageHeader, Card } from '../components';

export default function ProfilePage() {
  return (
    <StudentLayout>
      <PageHeader title="Profile" subtitle="Manage your student profile." />
      <Card>
        <p className="text-sm text-muted">Student profile placeholder.</p>
      </Card>
    </StudentLayout>
  );
}

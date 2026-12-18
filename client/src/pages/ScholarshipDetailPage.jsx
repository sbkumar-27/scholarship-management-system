import React from 'react';
import { useParams } from 'react-router-dom';
import { StudentLayout, PageHeader, Card } from '../components';

export default function ScholarshipDetailPage() {
  const { id } = useParams();

  return (
    <StudentLayout>
      <PageHeader
        title="Scholarship Details"
        subtitle={`Scholarship ID: ${id}`}
      />
      <Card>
        <p className="text-sm text-muted">Scholarship detail placeholder.</p>
      </Card>
    </StudentLayout>
  );
}

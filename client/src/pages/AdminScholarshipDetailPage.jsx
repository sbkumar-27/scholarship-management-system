import React from 'react';
import { useParams } from 'react-router-dom';
import { AdminLayout, PageHeader, Card } from '../components';

export default function AdminScholarshipDetailPage() {
  const { id } = useParams();

  return (
    <AdminLayout>
      <PageHeader
        title="Scholarship Details"
        subtitle={`Scholarship ID: ${id}`}
      />
      <Card>
        <p className="text-sm text-muted">Admin scholarship detail placeholder.</p>
      </Card>
    </AdminLayout>
  );
}

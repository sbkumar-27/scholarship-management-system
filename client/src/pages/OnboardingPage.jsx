import React from 'react';
import { Card, PageHeader, Button } from '../components';

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title="Student Onboarding"
          subtitle="Complete your academic and eligibility details."
        />
        <Card>
          <p className="text-sm text-muted">Onboarding form placeholder.</p>
          <div className="mt-4">
            <Button>Continue</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

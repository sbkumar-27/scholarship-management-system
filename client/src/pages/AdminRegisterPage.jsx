import React from 'react';
import { Link } from 'react-router-dom';
import { Card, Input, Button } from '../components';

export default function AdminRegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <h1 className="text-lg font-semibold text-primary">Patrata</h1>
        <p className="mt-1 text-sm text-muted">Admin Registration</p>
        <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
          <Input id="name" label="Full Name" type="text" placeholder="Full name" />
          <Input id="email" label="Email" type="email" placeholder="admin@example.edu" />
          <Input id="password" label="Password" type="password" placeholder="Create password" />
          <Button type="submit" className="w-full">Register</Button>
        </form>
        <div className="mt-4 text-xs text-muted">
          <Link to="/admin/login" className="text-primary hover:underline">Already have an account? Sign in</Link>
        </div>
      </Card>
    </div>
  );
}

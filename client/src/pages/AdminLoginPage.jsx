import React from 'react';
import { Link } from 'react-router-dom';
import { Card, Input, Button } from '../components';

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <h1 className="text-lg font-semibold text-primary">Patrata</h1>
        <p className="mt-1 text-sm text-muted">Admin Sign In</p>
        <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
          <Input id="email" label="Email" type="email" placeholder="admin@example.edu" />
          <Input id="password" label="Password" type="password" placeholder="Enter password" />
          <Button type="submit" className="w-full">Sign In</Button>
        </form>
        <div className="mt-4 flex items-center justify-between text-xs text-muted">
          <Link to="/admin/register" className="text-primary hover:underline">Register admin</Link>
          <Link to="/login" className="hover:underline">Student sign in</Link>
        </div>
      </Card>
    </div>
  );
}

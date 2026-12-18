import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { Card, Input, Button, useToast } from '../components';
import { loginAdmin } from '../api/admin';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    email: 'rajeshwari.kulkarni@patrata.gov.in',
    password: 'password123',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      await loginAdmin(form);
      showToast('Signed in to admin portal.', 'success');
      navigate('/admin/home');
    } catch (err) {
      setError(err.message || 'Failed to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <div className="flex items-center gap-2 text-primary">
          <ShieldCheck className="h-5 w-5" />
          <h1 className="text-lg font-semibold">Patrata</h1>
        </div>
        <p className="mt-1 text-sm text-muted">Administrator Sign In</p>

        {error && (
          <div className="mt-4 rounded-[6px] border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}

        <form className="mt-5 flex flex-col gap-4" onSubmit={handleSubmit}>
          <Input
            id="email"
            label="Official Email"
            type="email"
            placeholder="officer@patrata.gov.in"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="Enter password"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs text-muted">
          <Link to="/admin/register" className="text-primary hover:underline">
            Register admin
          </Link>
          <Link to="/login" className="hover:underline">
            Student sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}

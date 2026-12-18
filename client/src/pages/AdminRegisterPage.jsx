import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { Card, Input, Button, useToast } from '../components';
import { registerAdmin } from '../api/admin';

export default function AdminRegisterPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    designation: '',
    password: '',
    inviteCode: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.designation.trim() ||
      !form.password ||
      !form.inviteCode.trim()
    ) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);
    try {
      await registerAdmin({ ...form, role: 'admin' });
      showToast('Admin account registered.', 'success');
      navigate('/admin/home');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <div className="flex items-center gap-2 text-primary">
          <ShieldCheck className="h-5 w-5" />
          <h1 className="text-lg font-semibold">Akatsuki Scholarship Portal</h1>
        </div>
        <p className="mt-1 text-sm text-muted">Administrator Registration</p>

        {error && (
          <div className="mt-4 rounded-[6px] border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}

        <form className="mt-5 flex flex-col gap-3.5" onSubmit={handleSubmit}>
          <Input
            id="name"
            label="Full Name"
            type="text"
            placeholder="Dr. Rajeshwari Kulkarni"
            value={form.name}
            onChange={handleChange('name')}
            required
          />
          <Input
            id="email"
            label="Official Email"
            type="email"
            placeholder="officer@akatsuki.edu.in"
            value={form.email}
            onChange={handleChange('email')}
            required
          />
          <Input
            id="phone"
            label="Phone Number"
            type="tel"
            placeholder="+91 98204 51234"
            value={form.phone}
            onChange={handleChange('phone')}
            required
          />
          <Input
            id="designation"
            label="Designation"
            type="text"
            placeholder="Joint Director, State Scholarship Cell"
            value={form.designation}
            onChange={handleChange('designation')}
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="Create password"
            value={form.password}
            onChange={handleChange('password')}
            required
          />
          <Input
            id="inviteCode"
            label="Admin Invite Code"
            type="password"
            placeholder="Enter the admin invite code"
            value={form.inviteCode}
            onChange={handleChange('inviteCode')}
            required
          />
          <Button type="submit" className="mt-1 w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Creating account...' : 'Register Admin'}
          </Button>
        </form>

        <div className="mt-4 text-xs text-muted">
          <Link to="/login" className="text-primary hover:underline">
            Already have an account? Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}

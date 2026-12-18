import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Card, Input, Button } from '../components';
import { register } from '../api/student';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (!digits) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!/^[6-9]\d{9}$/.test(digits)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (!form.confirm) {
      nextErrors.confirm = 'Please confirm your password.';
    } else if (form.confirm !== form.password) {
      nextErrors.confirm = 'Passwords do not match.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone.replace(/\D/g, ''),
        password: form.password,
        role: 'student',
      });
      navigate('/onboarding');
    } catch (err) {
      setSubmitError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <h1 className="text-lg font-semibold text-primary">Patrata</h1>
        <p className="mt-1 text-sm text-muted">Student Registration</p>

        {submitError && (
          <div className="mt-4 rounded-[6px] border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {submitError}
          </div>
        )}

        <form className="mt-5 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
          <Input
            id="name"
            label="Full Name"
            type="text"
            placeholder="e.g. Aravind Krishnan"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            error={errors.name}
          />
          <Input
            id="email"
            label="Email"
            type="email"
            placeholder="student@college.edu.in"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
          />
          <Input
            id="phone"
            label="Phone Number"
            type="tel"
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            error={errors.phone}
          />
          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            error={errors.password}
          />
          <Input
            id="confirm"
            label="Confirm Password"
            type="password"
            placeholder="Re-enter password"
            value={form.confirm}
            onChange={(e) => updateField('confirm', e.target.value)}
            error={errors.confirm}
          />
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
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

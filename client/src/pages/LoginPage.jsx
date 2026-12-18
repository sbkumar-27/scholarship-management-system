import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button, CampusIllustration, Card, Input, useToast } from '../components';
import { login } from '../api/student';

export default function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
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
      const { user } = await login({ email, password });
      showToast('Signed in.', 'success');
      if (user?.role === 'admin') {
        navigate('/admin/home');
      } else if (user?.onboardingComplete) {
        navigate('/home');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      const msg = err.message || 'Unable to sign in. Please try again.';
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <header className="w-full border-b border-border bg-white px-6 py-4 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-primary">
          Akatsuki Scholarship Portal
        </h1>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <div className="hidden flex-col justify-between border-r border-border bg-primary-tint p-8 md:flex md:w-[60%] lg:p-12">
          <div className="flex flex-1 items-center justify-center">
            <CampusIllustration />
          </div>
          <p className="text-sm text-muted">
            Find, apply and track scholarships you&apos;re eligible for.
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center bg-background p-6 md:w-[40%]">
          <Card className="w-full max-w-[380px]">
            <h2 className="text-lg font-semibold text-text">Sign in</h2>
            <p className="mt-1 text-sm text-muted">
              Enter your credentials to continue.
            </p>

            {submitError && (
              <div className="mt-4 rounded-[6px] border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                {submitError}
              </div>
            )}

            <form className="mt-5 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
              <Input
                id="email"
                label="Email"
                type="email"
                placeholder="kavya.subramanian@ceg.annauniv.edu"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                error={errors.email}
                autoComplete="email"
              />
              <Input
                id="password"
                label="Password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                error={errors.password}
                autoComplete="current-password"
              />
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
              </Button>
            </form>

            <div className="mt-5 flex flex-col gap-2 border-t border-border pt-4 text-xs text-muted">
              <Link to="/register" className="text-primary hover:underline">
                New student? Create an account
              </Link>
              <Link to="/admin/register" className="hover:underline">
                Register as admin
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

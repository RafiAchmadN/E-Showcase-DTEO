'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { apiFetch } from '@/lib/utils';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: '',
    nim: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms and Conditions');
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: form.fullName,
          nim: form.nim,
          email: form.email,
          password: form.password,
          role: 'MAHASISWA',
        }),
      });
      router.push('/login');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-8rem)] grid-cols-1 lg:grid-cols-2">
      {/* Left - Hero */}
      <div className="relative hidden lg:block">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/90 to-primary/80" />
        <div className="absolute inset-0 bg-[url('/images/lab-bg.jpg')] bg-cover bg-center mix-blend-overlay" />
        <div className="relative flex h-full flex-col justify-end p-12">
          <h2 className="text-4xl font-black leading-tight text-white">
            A Legacy of<br /><em>Innovation</em> Starts Here.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80">
            Register to showcase your research, connect with industry leaders, and immortalize your academic journey in our digital curator gallery.
          </p>
          <div className="mt-8 flex gap-6">
            <div className="rounded-lg bg-white/10 px-5 py-3 backdrop-blur-sm">
              <p className="text-2xl font-bold text-white">500+</p>
              <p className="text-xs uppercase tracking-wider text-white/70">Active Exhibits</p>
            </div>
            <div className="rounded-lg bg-white/10 px-5 py-3 backdrop-blur-sm">
              <p className="text-2xl font-bold text-white">45</p>
              <p className="text-xs uppercase tracking-wider text-white/70">Partnerships</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right - Register Form */}
      <div className="flex items-center justify-center px-6 py-12 lg:px-16">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-primary">Create your profile</h1>
          <p className="mt-2 text-gray-500">Join the university&apos;s premier digital exhibition platform.</p>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <Input
              id="fullName"
              label="Full Name"
              placeholder="Enter your full legal name"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="nim"
                label="Student ID (NIM)"
                placeholder="8-12 digits"
                value={form.nim}
                onChange={(e) => handleChange('nim', e.target.value)}
                required
              />
              <Input
                id="email"
                label="University Email"
                type="email"
                placeholder="student@univ.ac.id"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
              />
            </div>
            <Input
              id="password"
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              required
            />
            <Input
              id="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              required
            />

            <label className="flex items-start gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 rounded border-gray-300"
              />
              I agree to the{' '}
              <Link href="#" className="text-primary hover:underline">Terms and Conditions</Link>{' '}
              and Privacy Policy.
            </label>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Creating...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Menu, X, ChevronDown } from 'lucide-react';
import type { User } from '@/types';

const publicLinks = [
  { href: '/', label: 'Beranda' },
  { href: '/e-showcase', label: 'E-Showcase' },
  { href: '/penilaian', label: 'Penilaian' },
  { href: '/tentang-kami', label: 'Tentang Kami' },
];

const dosenLinks = [
  { href: '/dashboard/dosen', label: 'Beranda' },
  { href: '/dashboard/dosen/e-showcase', label: 'E-Showcase' },
  { href: '/dashboard/dosen/dokumen-pjbl', label: 'Dokumen PJBL' },
  { href: '/dashboard/dosen/rubrik-nilai', label: 'Rubrik Nilai' },
];

const mahasiswaLinks = [
  { href: '/dashboard/mahasiswa', label: 'Beranda' },
  { href: '/dashboard/mahasiswa/e-showcase', label: 'E-Showcase' },
  { href: '/dashboard/mahasiswa/dokumen-pjbl', label: 'Dokumen PJBL' },
  { href: '/dashboard/mahasiswa/logbook', label: 'Logbook' },
  { href: '/dashboard/mahasiswa/project-charter', label: 'Project Charter' },
];

const adminLinks = [
  { href: '/dashboard/admin', label: 'Beranda' },
  { href: '/dashboard/admin/e-showcase', label: 'E-Showcase' },
  { href: '/dashboard/admin/dokumen-pjbl', label: 'Dokumen PJBL' },
  { href: '/dashboard/admin/dokumen-info', label: 'Dokumen Info' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
    }
  }, []);

  const isAuthenticated = !!user;
  const isDashboard = pathname.startsWith('/dashboard');

  let navLinks = publicLinks;
  if (isDashboard && user) {
    if (user.role === 'DOSEN') navLinks = dosenLinks;
    else if (user.role === 'MAHASISWA') navLinks = mahasiswaLinks;
    else if (user.role === 'ADMIN') navLinks = adminLinks;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <header className="sticky top-0 z-50 border-b border-surface-border bg-white">
      <div className="container-main flex h-16 items-center justify-between">
        <Link href={isDashboard && user ? `/dashboard/${user.role.toLowerCase()}` : '/'} className="text-lg font-bold tracking-tight text-primary">
          SIMPONI DTEO
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative text-sm font-medium transition-colors hover:text-primary',
                  isActive
                    ? 'text-primary after:absolute after:-bottom-[21px] after:left-0 after:right-0 after:h-0.5 after:bg-primary after:content-[""]'
                    : 'text-gray-600'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-surface-hover"
              >
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{user.role === 'DOSEN' ? 'Dosen' : user.role === 'ADMIN' ? 'Admin' : user.fullName}</p>
                  {user.nim && <p className="text-xs text-gray-500">{user.nim}</p>}
                </div>
                <div className="h-9 w-9 rounded-full bg-primary-200 flex items-center justify-center text-sm font-bold text-primary">
                  {user.fullName.charAt(0)}
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-surface-border bg-white py-1 shadow-lg">
                  <Link href={`/dashboard/${user.role.toLowerCase()}`} className="block px-4 py-2 text-sm hover:bg-surface-hover">
                    Dashboard
                  </Link>
                  <button onClick={handleLogout} className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-surface-hover">
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-800"
            >
              Login
            </Link>
          )}
        </div>

        <button
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-surface-border bg-white px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'text-sm font-medium',
                  pathname === link.href ? 'text-primary' : 'text-gray-600'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-surface-border pt-4">
            {isAuthenticated ? (
              <button onClick={handleLogout} className="text-sm font-medium text-red-600">Logout</button>
            ) : (
              <Link href="/login" className="text-sm font-semibold text-primary">Login</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getStoredUser, getToken } from '@/lib/auth';
import type { User, UserRole } from '@/types';

const AuthContext = createContext<User | null>(null);

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const roleDashboardMap: Record<UserRole, string> = {
  ADMIN: '/dashboard/admin',
  DOSEN: '/dashboard/dosen',
  MAHASISWA: '/dashboard/mahasiswa',
};

export default function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = getToken();
    const storedUser = getStoredUser();

    if (!token || !storedUser) {
      router.replace('/login');
      return;
    }

    // Check role-based access
    if (allowedRoles && !allowedRoles.includes(storedUser.role)) {
      // Redirect to correct dashboard for their role
      router.replace(roleDashboardMap[storedUser.role]);
      return;
    }

    // Auto-detect role from pathname if no allowedRoles specified
    if (!allowedRoles) {
      const pathRole = pathname.includes('/dashboard/admin')
        ? 'ADMIN'
        : pathname.includes('/dashboard/dosen')
        ? 'DOSEN'
        : pathname.includes('/dashboard/mahasiswa')
        ? 'MAHASISWA'
        : null;

      if (pathRole && storedUser.role !== pathRole) {
        router.replace(roleDashboardMap[storedUser.role]);
        return;
      }
    }

    setUser(storedUser);
    setIsChecking(false);
  }, [router, pathname, allowedRoles]);

  if (isChecking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-gray-500">Memverifikasi akses...</p>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}

export function useAuthUser(): User {
  const user = useContext(AuthContext);
  if (!user) {
    throw new Error('useAuthUser must be used within AuthGuard');
  }
  return user;
}

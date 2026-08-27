'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  FileText,
  BookOpen,
  BarChart3,
  CheckCircle2,
  Circle,
  Megaphone,
  Plus,
  Eye,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Group, Document, Announcement } from '@/types';

interface GroupWithDocs extends Group {
  documents: Document[];
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'APPROVED':
      return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    case 'SUBMITTED':
      return <span className="text-sm font-semibold text-blue-600">Submitted</span>;
    case 'NOT_UPLOADED':
      return <Circle className="h-5 w-5 text-gray-300" />;
    default:
      return <Circle className="h-5 w-5 text-gray-300" />;
  }
}

export default function DosenDashboard() {
  const user = useAuthUser();
  const router = useRouter();
  const [groups, setGroups] = useState<GroupWithDocs[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const [groupsRes, announcementsRes] = await Promise.all([
          apiFetch('/groups'),
          apiFetch('/announcements'),
        ]);

        const groupsList: Group[] = Array.isArray(groupsRes) ? groupsRes : groupsRes.data || [];
        const announcementsList: Announcement[] = Array.isArray(announcementsRes) ? announcementsRes : announcementsRes.data || [];
        setAnnouncements(announcementsList.slice(0, 5));

        // Fetch documents for each group
        const groupsWithDocs: GroupWithDocs[] = await Promise.all(
          groupsList.map(async (group) => {
            try {
              const docsRes = await apiFetch(`/documents/group/${group.id}`);
              const docs: Document[] = Array.isArray(docsRes) ? docsRes : docsRes.data || [];
              return { ...group, documents: docs };
            } catch {
              return { ...group, documents: [] };
            }
          })
        );

        setGroups(groupsWithDocs);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Gagal memuat data';
        if (message.includes('401') || message.toLowerCase().includes('unauthorized')) {
          router.replace('/login');
          return;
        }
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [router]);

  if (loading) {
    return (
      <div className="container-main py-8">
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  const totalStudents = groups.reduce((sum, g) => sum + (g.members?.length || 0), 0);
  const charterCount = groups.filter((g) => g.documents.some((d) => d.type === 'CHARTER' && d.status !== 'NOT_UPLOADED')).length;
  const logbookCount = groups.filter((g) => g.documents.some((d) => d.type === 'LOGBOOK' && d.status !== 'NOT_UPLOADED')).length;
  const reportCount = groups.filter((g) => g.documents.some((d) => d.type === 'REPORT' && d.status !== 'NOT_UPLOADED')).length;

  const stats = [
    { label: 'Mahasiswa Aktif', value: totalStudents, icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Project Charter', value: charterCount, icon: FileText, color: 'bg-green-100 text-green-600' },
    { label: 'Logbook Terisi', value: logbookCount, icon: BookOpen, color: 'bg-amber-100 text-amber-600' },
    { label: 'Group Report', value: reportCount, icon: BarChart3, color: 'bg-purple-100 text-purple-600' },
  ];

  function getDocStatus(docs: Document[], type: string): string {
    const doc = docs.find((d) => d.type === type);
    if (!doc) return 'NOT_UPLOADED';
    return doc.status;
  }

  function getLogbookProgress(docs: Document[]): string {
    const logbooks = docs.filter((d) => d.type === 'LOGBOOK');
    if (logbooks.length === 0) return '0%';
    const uploaded = logbooks.filter((d) => d.status !== 'NOT_UPLOADED').length;
    return `${Math.round((uploaded / logbooks.length) * 100)}%`;
  }

  const firstName = user.fullName.split(' ')[0];

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes} menit yang lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam yang lalu`;
    const days = Math.floor(hours / 24);
    return `${days} hari yang lalu`;
  }

  return (
    <div className="container-main py-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Selamat Datang {user.fullName}</h1>
          <p className="mt-1 max-w-2xl text-gray-500">
            Pantau perkembangan dokumen proyek mahasiswa dan lakukan penilaian secara kurasi.
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          Kelola Pengumuman
        </Button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Stat Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="flex items-center gap-4 border-l-4 border-l-primary p-5">
              <div className={`rounded-lg p-2.5 ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Main Content: Table + Sidebar */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Monitoring Table */}
        <div className="lg:col-span-2">
          <Card>
            <div className="px-6 pt-6 pb-4">
              <h2 className="text-lg font-bold text-gray-900">Monitoring Progress Kelompok</h2>
              <p className="text-sm text-gray-500">Pantau status pengerjaan dokumen setiap kelompok</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-y border-surface-border bg-surface-muted">
                    <th className="px-6 py-3 font-semibold text-gray-600">Kelompok</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-600">Charter</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-600">Logbook</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-600">Report</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-600">Correlation</th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-600">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-400">
                        Belum ada kelompok bimbingan
                      </td>
                    </tr>
                  )}
                  {groups.map((group) => (
                    <tr key={group.id} className="border-b border-surface-border last:border-0">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">{group.name}</p>
                        <p className="text-xs text-gray-400">{group.department}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <StatusIcon status={getDocStatus(group.documents, 'CHARTER')} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className={`text-sm font-semibold ${
                          parseInt(getLogbookProgress(group.documents)) >= 70
                            ? 'text-green-600'
                            : parseInt(getLogbookProgress(group.documents)) >= 50
                            ? 'text-amber-600'
                            : 'text-red-500'
                        }`}>
                          {getLogbookProgress(group.documents)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <StatusIcon status={getDocStatus(group.documents, 'REPORT')} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <StatusIcon status={getDocStatus(group.documents, 'CORRELATION')} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Link
                          href={`/dashboard/dosen/dokumen-pjbl`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                        >
                          <Eye className="h-4 w-4" />
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Announcements Sidebar */}
        <div>
          <Card className="bg-primary-900 border-primary-900 text-white">
            <div className="p-6">
              <div className="flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-white/80" />
                <h3 className="font-bold">Pengumuman Aktif</h3>
              </div>
              <div className="mt-4 space-y-4">
                {announcements.length === 0 && (
                  <p className="text-sm text-white/60">Belum ada pengumuman</p>
                )}
                {announcements.map((item) => (
                  <div key={item.id} className="rounded-lg bg-white/10 p-4">
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs text-white/70">{item.content}</p>
                    <p className="mt-2 text-xs text-white/50">{timeAgo(item.createdAt)}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

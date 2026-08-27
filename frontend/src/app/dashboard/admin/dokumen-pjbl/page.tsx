'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  BookOpen,
  BarChart3,
  Users,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Search,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Document, Group } from '@/types';

interface DocWithGroup {
  document: Document;
  groupName: string;
  groupDepartment: string;
  dosenName: string;
}

const docTypeLabels: Record<string, string> = {
  CHARTER: 'Project Charter',
  LOGBOOK: 'Logbook',
  REPORT: 'Laporan Akhir',
  CORRELATION: 'Korelasi Mata Kuliah',
};

function statusBadge(status: string) {
  switch (status) {
    case 'APPROVED':
      return <Badge variant="success">Disetujui</Badge>;
    case 'SUBMITTED':
      return <Badge variant="info">Terkirim</Badge>;
    case 'NOT_UPLOADED':
      return <Badge variant="warning">Belum Diunggah</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function AdminDokumenPjbl() {
  const user = useAuthUser();
  const router = useRouter();
  const [allDocs, setAllDocs] = useState<DocWithGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('Semua');

  useEffect(() => {
    async function fetchData() {
      try {
        const groupsRes = await apiFetch('/groups');
        const groups: Group[] = Array.isArray(groupsRes) ? groupsRes : groupsRes.data || [];

        const docsWithGroups: DocWithGroup[] = [];
        await Promise.all(
          groups.map(async (group) => {
            try {
              const docsRes = await apiFetch(`/documents/group/${group.id}`);
              const docs: Document[] = Array.isArray(docsRes) ? docsRes : docsRes.data || [];
              docs.forEach((doc) => {
                docsWithGroups.push({
                  document: doc,
                  groupName: group.name,
                  groupDepartment: group.department,
                  dosenName: group.supervisor?.fullName || '-',
                });
              });
            } catch {
              // skip
            }
          })
        );

        docsWithGroups.sort((a, b) => {
          const dateA = a.document.submittedAt ? new Date(a.document.submittedAt).getTime() : 0;
          const dateB = b.document.submittedAt ? new Date(b.document.submittedAt).getTime() : 0;
          return dateB - dateA;
        });

        setAllDocs(docsWithGroups);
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

  const totalGroups = new Set(allDocs.map((d) => d.groupName)).size;
  const totalFiles = allDocs.length;
  const logbookCount = allDocs.filter((d) => d.document.type === 'LOGBOOK').length;
  const reportCount = allDocs.filter((d) => d.document.type === 'REPORT').length;
  const approvedCount = allDocs.filter((d) => d.document.status === 'APPROVED').length;
  const completionRate = totalFiles > 0 ? Math.round((approvedCount / totalFiles) * 100) : 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;

  const overviewStats = [
    { label: 'Total Kelompok', value: totalGroups, icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Total File', value: totalFiles, icon: FileText, color: 'bg-green-100 text-green-600' },
    { label: 'Total Logbook', value: logbookCount, icon: BookOpen, color: 'bg-amber-100 text-amber-600' },
    { label: 'Group Report', value: reportCount, icon: BarChart3, color: 'bg-purple-100 text-purple-600' },
  ];

  const filterMap: Record<string, string | null> = {
    Semua: null,
    Charter: 'CHARTER',
    Logbook: 'LOGBOOK',
    Report: 'REPORT',
  };

  let filteredDocs = allDocs;
  if (activeFilter !== 'Semua' && filterMap[activeFilter]) {
    filteredDocs = filteredDocs.filter((d) => d.document.type === filterMap[activeFilter]);
  }
  if (searchQuery) {
    filteredDocs = filteredDocs.filter(
      (d) =>
        d.groupName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.dosenName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (docTypeLabels[d.document.type] || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  return (
    <div className="container-main py-8">
      <h1 className="text-3xl font-bold text-gray-900">Pantau Dokumen PjBL</h1>
      <p className="mt-1 text-gray-500">
        Monitoring keseluruhan pengumpulan dokumen dari seluruh kelompok dan dosen pembimbing.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Overview Stats */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="flex flex-col items-center justify-center p-6">
          <div className="relative h-28 w-28">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#E5E7EB" strokeWidth="8" />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#0D3B7A"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-primary">{completionRate}%</span>
              <span className="text-[10px] text-gray-400">Terkumpul</span>
            </div>
          </div>
          <p className="mt-2 text-xs font-semibold text-gray-600">Progress Global</p>
        </Card>

        {overviewStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="flex items-center gap-4 p-5">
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

      {/* Search + Filter */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <div className="w-full max-w-md">
          <Input
            placeholder="Cari dokumen, kelompok, atau dosen..."
            icon={<Search className="h-4 w-4" />}
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['Semua', 'Charter', 'Logbook', 'Report'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                activeFilter === filter
                  ? 'bg-primary text-white'
                  : 'border border-surface-border text-gray-600 hover:bg-surface-muted'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Document Table */}
      <Card className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-surface-border bg-surface-muted">
                <th className="px-6 py-3 font-semibold text-gray-600">Kelompok</th>
                <th className="px-6 py-3 font-semibold text-gray-600">Dosen</th>
                <th className="px-6 py-3 font-semibold text-gray-600">Jenis Dokumen</th>
                <th className="px-6 py-3 font-semibold text-gray-600">Status</th>
                <th className="px-6 py-3 font-semibold text-gray-600">Tanggal</th>
                <th className="px-6 py-3 text-center font-semibold text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-400">
                    Tidak ada dokumen ditemukan
                  </td>
                </tr>
              )}
              {filteredDocs.map((item, i) => (
                <tr key={`${item.document.id}-${i}`} className="border-b border-surface-border last:border-0">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-900">{item.groupName}</p>
                    <p className="text-xs text-gray-400">{item.groupDepartment}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{item.dosenName}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-700">{docTypeLabels[item.document.type] || item.document.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{statusBadge(item.document.status)}</td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1 text-gray-500">
                      <Clock className="h-3.5 w-3.5" />
                      {item.document.submittedAt
                        ? new Date(item.document.submittedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                        : '-'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      {item.document.fileUrl && (
                        <>
                          <a href={item.document.fileUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-primary hover:bg-primary/5" title="Lihat">
                            <Eye className="h-4 w-4" />
                          </a>
                          <a href={item.document.fileUrl} download className="rounded-lg p-2 text-gray-400 hover:bg-gray-100" title="Download">
                            <Download className="h-4 w-4" />
                          </a>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

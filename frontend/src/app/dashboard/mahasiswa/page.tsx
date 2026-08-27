'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Users, FileCheck, BookOpen, AlertCircle, Clock, ExternalLink } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Group, Document, Announcement, Project } from '@/types';

const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'info' }> = {
  DRAFT: { label: 'Draft', variant: 'info' },
  PENDING_REVIEW: { label: 'Menunggu Review Admin', variant: 'warning' },
  PUBLISHED: { label: 'Dipublikasikan', variant: 'success' },
  REJECTED: { label: 'Ditolak', variant: 'error' },
};

const docTypeLabels: Record<string, string> = {
  CHARTER: 'Project Charter',
  LOGBOOK: 'Logbook Mingguan',
  REPORT: 'Laporan Akhir',
  CORRELATION: 'Korelasi Mata Kuliah',
};

function getDocIcon(type: string, status: string) {
  const iconMap: Record<string, { Icon: typeof FileCheck; bgColor: string; textColor: string }> = {
    CHARTER: { Icon: FileCheck, bgColor: 'bg-green-100', textColor: 'text-green-600' },
    LOGBOOK: { Icon: BookOpen, bgColor: 'bg-blue-100', textColor: 'text-blue-600' },
    REPORT: { Icon: AlertCircle, bgColor: 'bg-red-100', textColor: 'text-red-600' },
    CORRELATION: { Icon: Clock, bgColor: 'bg-orange-100', textColor: 'text-orange-600' },
  };
  const cfg = iconMap[type] || iconMap.CHARTER;
  if (status === 'NOT_UPLOADED') {
    return { ...cfg, bgColor: 'bg-red-100', textColor: 'text-red-600' };
  }
  if (status === 'APPROVED') {
    return { ...cfg, bgColor: 'bg-green-100', textColor: 'text-green-600' };
  }
  return cfg;
}

function getDocStatusLabel(status: string) {
  switch (status) {
    case 'APPROVED':
      return { label: 'Approved', color: 'text-green-600' };
    case 'SUBMITTED':
      return { label: 'Submitted', color: 'text-blue-600' };
    case 'NOT_UPLOADED':
      return { label: 'Not Uploaded', color: 'text-red-600' };
    default:
      return { label: status, color: 'text-gray-600' };
  }
}

export default function MahasiswaDashboard() {
  const user = useAuthUser();
  const router = useRouter();
  const [group, setGroup] = useState<Group | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [averageScore, setAverageScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch user's groups
        const groupsRes = await apiFetch('/groups/my-groups');
        const groups: Group[] = Array.isArray(groupsRes) ? groupsRes : groupsRes.data || [];
        const myGroup = groups[0] || null;
        setGroup(myGroup);

        // Fetch announcements
        const announcementsRes = await apiFetch('/announcements');
        const announcementsList: Announcement[] = Array.isArray(announcementsRes) ? announcementsRes : announcementsRes.data || [];
        setAnnouncements(announcementsList.slice(0, 5));

        if (myGroup) {
          // Fetch documents for the group
          const docsRes = await apiFetch(`/documents/group/${myGroup.id}`);
          const docsList: Document[] = Array.isArray(docsRes) ? docsRes : docsRes.data || [];
          setDocuments(docsList);

          // Fetch projects (user's own)
          try {
            const projectsRes = await apiFetch('/projects');
            const projectsList: Project[] = Array.isArray(projectsRes) ? projectsRes : projectsRes.data || [];
            const myProject = projectsList[0] || null;
            setProject(myProject);

            if (myProject) {
              try {
                const avgRes = await apiFetch(`/assessments/project/${myProject.id}/average`);
                setAverageScore(typeof avgRes === 'number' ? avgRes : avgRes.average ?? null);
              } catch {
                // assessment may not exist yet
              }
            }
          } catch {
            // projects may not exist
          }
        }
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
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-sm text-gray-500">Memuat dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-main py-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
          <p className="mt-2 text-sm text-red-700">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => window.location.reload()}>
            Coba Lagi
          </Button>
        </div>
      </div>
    );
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
      {/* Welcome */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Selamat Datang, {firstName}.</h1>
          <p className="mt-1 text-gray-500">
            Pantau progres proyek PjBL kamu dan koordinasikan langkah selanjutnya bersama tim.
          </p>
        </div>
        <Link href="/dashboard/mahasiswa/e-showcase">
          <Button>Showcase Project</Button>
        </Link>
      </div>

      {/* Group Info + Showcase Status + Score */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Group Info */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">{group?.name || 'Belum ada kelompok'}</h3>
            {group && <Badge variant="info">Semester {group.semester}</Badge>}
          </div>
          {group?.supervisor && (
            <div className="mt-4 flex items-center gap-3">
              <Users className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400">Supervisor</p>
                <p className="text-sm font-semibold text-gray-900">{group.supervisor.fullName}</p>
              </div>
            </div>
          )}
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Anggota Tim</p>
            <div className="mt-2 flex -space-x-2">
              {(group?.members || []).slice(0, 3).map((member, i) => (
                <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-primary-200 flex items-center justify-center text-xs font-bold text-primary">
                  {member.fullName.charAt(0)}
                </div>
              ))}
              {(group?.members?.length || 0) > 3 && (
                <div className="h-8 w-8 rounded-full border-2 border-white bg-primary flex items-center justify-center text-xs font-bold text-white">
                  +{(group?.members?.length || 0) - 3}
                </div>
              )}
              {(!group?.members || group.members.length === 0) && (
                <p className="text-sm text-gray-400">Belum ada anggota</p>
              )}
            </div>
          </div>
        </Card>

        {/* Showcase Status */}
        <Card className="p-6">
          <div className="flex items-center gap-2 text-gray-400">
            <ExternalLink className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wider">Showcase Status</p>
          </div>
          {project ? (
            <>
              <h3 className="mt-3 text-lg font-bold text-gray-900">{project.title}</h3>
              <Badge variant={statusMap[project.status]?.variant || 'info'} className="mt-2">
                <span className="mr-1">{'●'}</span> {statusMap[project.status]?.label || project.status}
              </Badge>
            </>
          ) : (
            <p className="mt-3 text-sm text-gray-400">Belum ada proyek showcase</p>
          )}
          <Link href="/dashboard/mahasiswa/e-showcase" className="mt-4 inline-flex items-center text-sm font-medium text-primary hover:underline">
            Lihat Detail Preview &gt;
          </Link>
        </Card>

        {/* Score Card */}
        <Card className="bg-primary p-6 text-white border-primary">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Estimasi Nilai</p>
          <p className="mt-2 text-5xl font-black">
            {averageScore !== null ? averageScore.toFixed(1) : '-'}
            <span className="text-lg font-normal text-white/60">/100</span>
          </p>
          <Link href="/dashboard/mahasiswa/rubrik-nilai" className="mt-4 inline-flex items-center text-sm font-medium text-white/80 hover:text-white">
            Selengkapnya &gt;
          </Link>
        </Card>
      </div>

      {/* Announcements + PjBL Status */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Announcements */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Pengumuman</h3>
          <div className="mt-3 space-y-3">
            {announcements.length === 0 && (
              <p className="text-sm text-gray-400">Belum ada pengumuman</p>
            )}
            {announcements.map((ann) => (
              <Card
                key={ann.id}
                className={`p-4 border-l-4 ${
                  ann.type === 'DEADLINE' ? 'border-l-amber-400' : 'border-l-primary'
                }`}
              >
                <p className={`text-xs font-semibold ${ann.type === 'DEADLINE' ? 'text-amber-600' : 'text-primary'}`}>
                  {ann.type === 'DEADLINE' ? 'Batas Waktu' : 'Pengumuman Baru'}
                </p>
                <p className="mt-1 font-semibold text-gray-900">{ann.title}</p>
                <p className="mt-1 text-xs text-gray-400">{timeAgo(ann.createdAt)}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* PjBL Document Status */}
        <div>
          <h3 className="text-lg font-bold text-gray-900">Status Dokumen PjBL</h3>
          <div className="mt-4 grid grid-cols-2 gap-4">
            {documents.length === 0 && (
              <p className="col-span-2 text-sm text-gray-400">Belum ada dokumen</p>
            )}
            {documents.map((doc) => {
              const iconCfg = getDocIcon(doc.type, doc.status);
              const statusCfg = getDocStatusLabel(doc.status);
              const Icon = iconCfg.Icon;
              return (
                <Card key={doc.id} className="flex items-center gap-3 p-4">
                  <div className={`rounded-lg p-2 ${iconCfg.bgColor}`}>
                    <Icon className={`h-5 w-5 ${iconCfg.textColor}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{docTypeLabels[doc.type] || doc.type}</p>
                    <p className={`text-xs font-semibold uppercase ${statusCfg.color}`}>{statusCfg.label}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

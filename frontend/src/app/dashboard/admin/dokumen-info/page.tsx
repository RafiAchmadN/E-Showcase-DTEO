'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  User,
  Users,
  FileText,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  ImageIcon,
  Video,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Project } from '@/types';

function getStatusBadge(status: string) {
  switch (status) {
    case 'PENDING_REVIEW':
      return <Badge variant="warning">Pending Review</Badge>;
    case 'PUBLISHED':
      return <Badge variant="success">Approved</Badge>;
    case 'REJECTED':
      return <Badge variant="error">Rejected</Badge>;
    case 'DRAFT':
      return <Badge variant="info">Draft</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function AdminDokumenInfo() {
  const user = useAuthUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams.get('id');

  const [project, setProject] = useState<Project | null>(null);
  const [pendingProjects, setPendingProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminNote, setAdminNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        if (projectId) {
          // Fetch specific project
          const res = await apiFetch(`/projects/${projectId}`);
          setProject(res);
        } else {
          // Fetch first pending project
          const res = await apiFetch('/projects?status=PENDING_REVIEW');
          const projects: Project[] = Array.isArray(res) ? res : res.data || [];
          setPendingProjects(projects);
          if (projects.length > 0) {
            setProject(projects[0]);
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
  }, [projectId, router]);

  async function handleStatusUpdate(newStatus: 'PUBLISHED' | 'REJECTED') {
    if (!project) return;
    setActionLoading(true);
    try {
      await apiFetch(`/projects/${project.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus, note: adminNote }),
      });
      // Refresh
      const res = await apiFetch(`/projects/${project.id}`);
      setProject(res);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal mengubah status';
      alert(message);
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="container-main py-8">
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container-main py-8">
        <Link href="/dashboard/admin/e-showcase" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Kembali ke E-Showcase
        </Link>
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-400">Tidak ada proyek untuk direview</p>
        </div>
      </div>
    );
  }

  const mediaItems = [
    ...(project.images || []).map((img) => ({
      type: 'image' as const,
      label: img.caption || 'Foto Proyek',
      url: img.url,
    })),
    ...(project.videoUrl ? [{ type: 'video' as const, label: 'Video Demo', url: project.videoUrl }] : []),
  ];

  return (
    <div className="container-main py-8">
      {/* Back link */}
      <Link href="/dashboard/admin/e-showcase" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" /> Kembali ke E-Showcase
      </Link>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Header */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">{project.title}</h1>
            {getStatusBadge(project.status)}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {project.members?.[0]?.fullName || 'Unknown'}
            </span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {project.group?.name || '-'}
            </span>
            <span className="text-gray-300">|</span>
            <span>Dosen: {project.supervisor?.fullName || '-'}</span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(project.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-gray-900">Deskripsi Proyek</h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">{project.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.category && <Badge variant="outline">{project.category}</Badge>}
              {project.tools?.map((tool) => (
                <Badge key={tool.id} variant="outline">{tool.name}</Badge>
              ))}
            </div>
          </Card>

          {/* Media Gallery */}
          {mediaItems.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-bold text-gray-900">Media Proyek</h2>
              <p className="text-sm text-gray-500">Gambar dan video yang diunggah untuk showcase.</p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                {mediaItems.map((media, i) => (
                  <div key={i} className="group relative overflow-hidden rounded-lg border border-surface-border">
                    <div className="aspect-[16/10] bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                      {media.type === 'video' ? (
                        <a href={media.url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/90 text-white">
                            <Play className="h-5 w-5 ml-0.5" />
                          </div>
                          <span className="text-xs text-gray-400">Video Demo</span>
                        </a>
                      ) : media.url ? (
                        <img src={media.url} alt={media.label} className="h-full w-full object-cover" />
                      ) : (
                        <ImageIcon className="h-10 w-10 text-gray-300" />
                      )}
                    </div>
                    <div className="flex items-center justify-between border-t border-surface-border px-3 py-2">
                      <div className="flex items-center gap-2">
                        {media.type === 'video' ? (
                          <Video className="h-3.5 w-3.5 text-gray-400" />
                        ) : (
                          <ImageIcon className="h-3.5 w-3.5 text-gray-400" />
                        )}
                        <span className="text-xs font-medium text-gray-600">{media.label}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Features */}
          {project.features && project.features.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-bold text-gray-900">Fitur Proyek</h2>
              <div className="mt-4 space-y-3">
                {project.features.map((feature) => (
                  <div key={feature.id} className="rounded-lg border border-surface-border p-4">
                    <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                    <p className="mt-1 text-sm text-gray-600">{feature.description}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Approval Controls */}
          <Card className="border-t-4 border-t-primary p-6">
            <h3 className="text-lg font-bold text-gray-900">Keputusan Admin</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tinjau seluruh konten dan berikan keputusan akhir.
            </p>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Catatan Admin
              </label>
              <textarea
                className="w-full rounded-lg border border-surface-border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                rows={4}
                placeholder="Tambahkan catatan atau alasan keputusan..."
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
              />
            </div>

            {project.status === 'PENDING_REVIEW' && (
              <div className="mt-4 flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => handleStatusUpdate('PUBLISHED')}
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Setujui
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                  onClick={() => handleStatusUpdate('REJECTED')}
                  disabled={actionLoading}
                >
                  <XCircle className="h-4 w-4" />
                  Tolak
                </Button>
              </div>
            )}

            {project.status !== 'PENDING_REVIEW' && (
              <div className="mt-4">
                <Badge variant={project.status === 'PUBLISHED' ? 'success' : 'error'}>
                  {project.status === 'PUBLISHED' ? 'Sudah Disetujui' : 'Sudah Ditolak'}
                </Badge>
              </div>
            )}
          </Card>

          {/* Project Info */}
          <Card className="p-6">
            <h3 className="font-bold text-gray-900">Informasi Proyek</h3>
            <div className="mt-4 space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Kategori</p>
                <p className="mt-0.5 text-sm font-medium text-gray-700">{project.category || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Dosen Pembimbing</p>
                <p className="mt-0.5 text-sm font-medium text-gray-700">{project.supervisor?.fullName || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Kelompok</p>
                <p className="mt-0.5 text-sm font-medium text-gray-700">{project.group?.name || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Tahun Batch</p>
                <p className="mt-0.5 text-sm font-medium text-gray-700">{project.batchYear || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Anggota Tim</p>
                <div className="mt-1 space-y-1">
                  {(project.members || []).map((member) => (
                    <p key={member.id} className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary">
                        {member.fullName.charAt(0)}
                      </span>
                      {member.fullName}
                    </p>
                  ))}
                  {(!project.members || project.members.length === 0) && (
                    <p className="text-sm text-gray-400">Tidak ada data anggota</p>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Tanggal Pengajuan</p>
                <p className="mt-0.5 text-sm font-medium text-gray-700">
                  {new Date(project.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </Card>

          {/* Status Timeline */}
          <Card className="p-6">
            <h3 className="font-bold text-primary">Status Alur Publikasi</h3>
            <div className="mt-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Dikirim Mahasiswa</p>
                  <p className="text-xs text-gray-400">
                    {new Date(project.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  project.status !== 'DRAFT' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                }`}>
                  {project.status !== 'DRAFT' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                </div>
                <div>
                  <p className="text-sm font-semibold">Review Dosen</p>
                  <p className="text-xs text-gray-400">
                    {project.status !== 'DRAFT' ? 'Sudah direview' : 'Menunggu review'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  project.status === 'PENDING_REVIEW' ? 'bg-amber-100 text-amber-600' :
                  project.status === 'PUBLISHED' ? 'bg-green-100 text-green-600' :
                  project.status === 'REJECTED' ? 'bg-red-100 text-red-600' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {project.status === 'PENDING_REVIEW' ? '?' :
                   project.status === 'PUBLISHED' ? <CheckCircle2 className="h-3.5 w-3.5" /> :
                   project.status === 'REJECTED' ? <XCircle className="h-3.5 w-3.5" /> :
                   <Clock className="h-3.5 w-3.5" />}
                </div>
                <div>
                  <p className="text-sm font-semibold">Review Admin</p>
                  <p className="text-xs text-gray-400">
                    {project.status === 'PENDING_REVIEW' ? 'Menunggu keputusan Anda' :
                     project.status === 'PUBLISHED' ? 'Disetujui' :
                     project.status === 'REJECTED' ? 'Ditolak' :
                     'Menunggu'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  project.status === 'PUBLISHED' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                }`}>
                  {project.status === 'PUBLISHED' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                </div>
                <div>
                  <p className={`text-sm font-semibold ${project.status !== 'PUBLISHED' ? 'text-gray-400' : ''}`}>
                    Terbit di Galeri
                  </p>
                  <p className="text-xs text-gray-400">
                    {project.status === 'PUBLISHED' ? 'Sudah dipublikasikan' : 'Menunggu persetujuan'}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

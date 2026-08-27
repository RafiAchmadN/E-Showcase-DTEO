'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Heart,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Project } from '@/types';

const tabs = ['All Showcase', 'Requested Showcase'];

function getStatusBadge(status: string) {
  switch (status) {
    case 'PENDING_REVIEW':
      return <Badge variant="warning">Pending</Badge>;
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

export default function AdminEShowcase() {
  const user = useAuthUser();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('All Showcase');
  const [showcaseProjects, setShowcaseProjects] = useState<Project[]>([]);
  const [requestedProjects, setRequestedProjects] = useState<Project[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    async function fetchShowcase() {
      setLoading(true);
      try {
        const res = await apiFetch(`/projects/showcase?page=${page}&limit=6`);
        const projects: Project[] = Array.isArray(res) ? res : res.data || [];
        setShowcaseProjects(projects);
        if (res.totalPages) setTotalPages(res.totalPages);
        else if (res.meta?.totalPages) setTotalPages(res.meta.totalPages);
      } catch (err: unknown) {
        if (err instanceof Error && (err.message.includes('401') || err.message.toLowerCase().includes('unauthorized'))) {
          router.replace('/login');
        }
      } finally {
        setLoading(false);
      }
    }
    if (activeTab === 'All Showcase') fetchShowcase();
  }, [activeTab, page, router]);

  async function fetchRequested() {
    setLoading(true);
    try {
      const res = await apiFetch('/projects?status=PENDING_REVIEW');
      const projects: Project[] = Array.isArray(res) ? res : res.data || [];
      setRequestedProjects(projects);
    } catch (err: unknown) {
      if (err instanceof Error && (err.message.includes('401') || err.message.toLowerCase().includes('unauthorized'))) {
        router.replace('/login');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === 'Requested Showcase') fetchRequested();
  }, [activeTab, router]);

  async function handleStatusUpdate(projectId: string, newStatus: 'PUBLISHED' | 'REJECTED') {
    setActionLoading(projectId);
    try {
      await apiFetch(`/projects/${projectId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      // Refresh the requested list
      await fetchRequested();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal mengubah status';
      alert(message);
    } finally {
      setActionLoading(null);
    }
  }

  const filteredShowcase = searchQuery
    ? showcaseProjects.filter((p) => p.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : showcaseProjects;

  const filteredRequested = searchQuery
    ? requestedProjects.filter((p) => p.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : requestedProjects;

  return (
    <div className="container-main py-8">
      {/* Tabs */}
      <div className="flex gap-3 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setPage(1); setSearchQuery(''); }}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              activeTab === tab
                ? 'bg-primary text-white'
                : 'bg-white border border-surface-border text-gray-600 hover:bg-surface-muted'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'All Showcase' ? (
        <>
          <h1 className="text-3xl font-bold text-gray-900">E-Showcase</h1>
          <p className="mt-2 max-w-xl text-gray-500">
            Kelola dan review seluruh proyek showcase dari semua program studi.
          </p>

          <div className="mt-6 max-w-md">
            <Input
              placeholder="Cari proyek showcase..."
              icon={<Search className="h-4 w-4" />}
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="mt-8 flex justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredShowcase.length === 0 && (
                  <p className="col-span-3 text-center text-sm text-gray-400">Belum ada proyek showcase</p>
                )}
                {filteredShowcase.map((project) => (
                  <div key={project.id} className="group overflow-hidden rounded-xl border border-surface-border bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="aspect-[16/10] bg-gradient-to-br from-gray-200 to-gray-300">
                      {project.thumbnailUrl && (
                        <img src={project.thumbnailUrl} alt={project.title} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="p-4">
                      <Badge variant="primary">{project.category}</Badge>
                      <h3 className="mt-2 text-base font-bold text-primary">{project.title}</h3>
                      <p className="mt-1 text-xs text-gray-500">
                        By {project.members?.map((m) => m.fullName).join(', ') || 'Unknown'}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-surface-border px-4 py-3">
                      <Link href={`/e-showcase/${project.id}`} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-800">
                        Detail Project
                      </Link>
                      <Heart className="h-5 w-5 text-gray-400 hover:text-red-500 cursor-pointer" />
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="rounded-lg border border-surface-border p-2 hover:bg-surface-muted disabled:opacity-50">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map((p) => (
                    <button key={p} onClick={() => setPage(p)} className={`rounded-lg px-3.5 py-2 text-sm font-medium ${p === page ? 'bg-primary text-white' : 'border border-surface-border hover:bg-surface-muted'}`}>
                      {p}
                    </button>
                  ))}
                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="rounded-lg border border-surface-border p-2 hover:bg-surface-muted disabled:opacity-50">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold text-gray-900">Daftar Pengajuan Showcase</h1>
          <p className="mt-2 max-w-xl text-gray-500">
            Setujui atau tolak pengajuan showcase dari mahasiswa. Gunakan filter untuk mempercepat review.
          </p>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600">Pengajuan Terbaru</span>
              <Badge variant="warning">{requestedProjects.length} pending</Badge>
            </div>
          </div>

          <div className="mt-4 max-w-md">
            <Input
              placeholder="Cari pengajuan..."
              icon={<Search className="h-4 w-4" />}
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="mt-8 flex justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {filteredRequested.length === 0 && (
                <p className="text-center text-sm text-gray-400">Tidak ada pengajuan pending</p>
              )}
              {filteredRequested.map((item) => (
                <Card key={item.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="text-base font-bold text-gray-900 truncate">{item.title}</h3>
                        {getStatusBadge(item.status)}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5" />
                          {item.members?.[0]?.fullName || 'Unknown'}
                        </span>
                        <span className="text-gray-300">|</span>
                        <span>{item.group?.name || '-'}</span>
                        <span className="text-gray-300">|</span>
                        <span className="text-gray-500">Dosen: {item.supervisor?.fullName || '-'}</span>
                        <span className="text-gray-300">|</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(item.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.status === 'PENDING_REVIEW' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStatusUpdate(item.id, 'REJECTED')}
                            disabled={actionLoading === item.id}
                          >
                            <XCircle className="h-3.5 w-3.5 text-red-500" />
                            Tolak
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleStatusUpdate(item.id, 'PUBLISHED')}
                            disabled={actionLoading === item.id}
                          >
                            {actionLoading === item.id ? (
                              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            Setujui
                          </Button>
                        </>
                      )}
                      <Link href={`/dashboard/admin/dokumen-info`}>
                        <Button variant="ghost" size="sm">Review</Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

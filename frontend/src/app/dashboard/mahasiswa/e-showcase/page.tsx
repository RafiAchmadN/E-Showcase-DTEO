'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Project, Group } from '@/types';

const tabs = ['All Showcase', 'My Showcase'];

const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'info' }> = {
  DRAFT: { label: 'Draft', variant: 'info' },
  PENDING_REVIEW: { label: 'Menunggu Review', variant: 'warning' },
  PUBLISHED: { label: 'Dipublikasikan', variant: 'success' },
  REJECTED: { label: 'Ditolak', variant: 'error' },
};

export default function MahasiswaEShowcase() {
  const user = useAuthUser();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('All Showcase');
  const [showcaseProjects, setShowcaseProjects] = useState<Project[]>([]);
  const [myProjects, setMyProjects] = useState<Project[]>([]);
  const [myGroup, setMyGroup] = useState<Group | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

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
    if (activeTab === 'All Showcase') {
      fetchShowcase();
    }
  }, [activeTab, page, router]);

  useEffect(() => {
    async function fetchMyProjects() {
      setLoading(true);
      try {
        const [projectsRes, groupsRes] = await Promise.all([
          apiFetch('/projects'),
          apiFetch('/groups/my-groups'),
        ]);
        const projects: Project[] = Array.isArray(projectsRes) ? projectsRes : projectsRes.data || [];
        setMyProjects(projects);

        const groups: Group[] = Array.isArray(groupsRes) ? groupsRes : groupsRes.data || [];
        setMyGroup(groups[0] || null);
      } catch (err: unknown) {
        if (err instanceof Error && (err.message.includes('401') || err.message.toLowerCase().includes('unauthorized'))) {
          router.replace('/login');
        }
      } finally {
        setLoading(false);
      }
    }
    if (activeTab === 'My Showcase') {
      fetchMyProjects();
    }
  }, [activeTab, router]);

  if (activeTab === 'My Showcase') {
    const myProject = myProjects[0];

    return (
      <div className="container-main py-8">
        <div className="flex gap-3 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                activeTab === tab ? 'bg-primary text-white' : 'bg-white border border-surface-border text-gray-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <h1 className="text-3xl font-bold text-gray-900">E-Showcase Manager</h1>
        <p className="mt-2 max-w-xl text-gray-500">
          Kurasi tampilan publik proyek Anda. Pastikan dokumentasi visual dan deskripsi teknis mencerminkan kualitas terbaik dari karya inovasi Anda.
        </p>

        <div className="mt-4 flex gap-3">
          <Button variant="outline">Pratinjau Galeri</Button>
          <Button>Download</Button>
          <Button className="bg-accent hover:bg-accent-light">Submit Galeri</Button>
        </div>

        {loading ? (
          <div className="mt-8 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-xl border border-surface-border p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Kartu Proyek Utama</h2>
                  {myProject && (
                    <Badge variant={statusMap[myProject.status]?.variant || 'info'}>
                      {statusMap[myProject.status]?.label || myProject.status}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-gray-500">Penampilan proyek Anda di daftar galeri utama.</p>
                <div className="mt-4 aspect-[16/9] overflow-hidden rounded-xl bg-gradient-to-br from-gray-200 to-gray-300">
                  {myProject?.thumbnailUrl ? (
                    <img src={myProject.thumbnailUrl} alt={myProject.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <svg className="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Judul Proyek</p>
                    <div className="mt-1 rounded-lg border border-surface-border p-3 text-sm">
                      {myProject?.title || 'Belum ada proyek'}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Deskripsi Singkat</p>
                    <div className="mt-1 rounded-lg border border-surface-border p-3 text-sm">
                      {myProject?.description || 'Belum ada deskripsi'}
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Kategori</p>
                  <div className="mt-2 flex gap-2">
                    {myProject?.category ? (
                      <Badge>{myProject.category}</Badge>
                    ) : (
                      <span className="text-sm text-gray-400">Belum ada kategori</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Video & Photos */}
              <div className="grid grid-cols-2 gap-6">
                <div className="rounded-xl border border-surface-border p-5 border-t-4 border-t-primary">
                  <h3 className="flex items-center gap-2 font-bold text-gray-900">
                    <span>{'▶'}</span> Video Demo
                  </h3>
                  {myProject?.videoUrl ? (
                    <div className="mt-3 rounded-lg border border-gray-300 p-3 text-center text-sm text-primary">
                      <a href={myProject.videoUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        Lihat Video
                      </a>
                    </div>
                  ) : (
                    <div className="mt-3 rounded-lg border-2 border-dashed border-gray-300 p-8 text-center text-sm text-gray-400">
                      Unggah MP4 atau Link YouTube
                    </div>
                  )}
                </div>
                <div className="rounded-xl border border-surface-border p-5 border-t-4 border-t-primary">
                  <h3 className="flex items-center gap-2 font-bold text-gray-900">
                    <span>{'📄'}</span> Foto Proyek
                  </h3>
                  <div className="mt-3 space-y-2">
                    {(myProject?.images || []).map((img) => (
                      <div key={img.id} className="flex items-center justify-between rounded-lg border border-surface-border p-3 text-sm">
                        <span className="flex items-center gap-2">{'📄'} {img.caption || 'Foto Proyek'}</span>
                      </div>
                    ))}
                    {(!myProject?.images || myProject.images.length === 0) && (
                      <div className="rounded-lg border-2 border-dashed border-gray-300 p-4 text-center text-sm text-gray-400">
                        Belum ada foto
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              <div className="rounded-xl bg-primary-900 p-5 text-white">
                <h3 className="flex items-center gap-2 text-sm font-bold">{'✨'} Tips Kurator</h3>
                <p className="mt-2 text-sm text-white/80 italic">
                  &ldquo;Gunakan foto dengan pencahayaan tinggi dan latar belakang bersih. Pastikan deskripsi Anda menjawab masalah nyata yang ingin diselesaikan.&rdquo;
                </p>
                <div className="mt-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">1</span>
                    <p className="text-xs text-white/70">Gunakan rasio gambar 16:9 untuk hasil terbaik di galeri.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">2</span>
                    <p className="text-xs text-white/70">Berikan kategori yang relevan untuk meningkatkan pencarian.</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-surface-border p-5">
                <h3 className="font-bold text-primary">Status Alur Publikasi</h3>
                <div className="mt-4 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 h-6 w-6 rounded-full flex items-center justify-center ${
                      myProject ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      {myProject ? '✓' : '○'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Draf Selesai</p>
                      <p className="text-xs text-gray-400">
                        {myProject ? new Date(myProject.createdAt).toLocaleDateString('id-ID') : 'Menunggu'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 h-6 w-6 rounded-full flex items-center justify-center ${
                      myProject?.status === 'PENDING_REVIEW' || myProject?.status === 'PUBLISHED'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      {'⟳'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Review Admin</p>
                      <p className="text-xs text-gray-400">
                        {myProject?.status === 'PENDING_REVIEW' ? 'Sedang diproses oleh Tim Akademik' : 'Menunggu pengajuan'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 h-6 w-6 rounded-full flex items-center justify-center ${
                      myProject?.status === 'PUBLISHED' ? 'bg-green-100' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {myProject?.status === 'PUBLISHED' ? '✓' : '○'}
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${myProject?.status !== 'PUBLISHED' ? 'text-gray-400' : ''}`}>
                        Terbit di Galeri
                      </p>
                      <p className="text-xs text-gray-400">
                        {myProject?.status === 'PUBLISHED' ? 'Proyek sudah dipublikasikan' : 'Menunggu persetujuan akhir'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-surface-border p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Informasi Tim</p>
                <div className="mt-3 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded bg-primary-100 flex items-center justify-center">
                      <UsersIcon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{myGroup?.name || 'Belum ada grup'}</p>
                      <p className="text-xs text-gray-400">{myGroup?.members?.length || 0} Anggota Terdaftar</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded bg-primary-100 flex items-center justify-center">
                      <span className="text-xs text-primary">{'🎓'}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{myGroup?.department || 'Belum ada departemen'}</p>
                      <p className="text-xs text-gray-400">Semester {myGroup?.semester || '-'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container-main py-8">
      <div className="flex gap-3 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setPage(1); }}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              activeTab === tab ? 'bg-primary text-white' : 'bg-white border border-surface-border text-gray-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <h1 className="text-3xl font-bold text-gray-900">E-Showcase</h1>
      <p className="mt-2 max-w-xl text-gray-500">
        Exploring the intersection of engineering excellence and creative problem solving across all academic departments.
      </p>

      {loading ? (
        <div className="mt-8 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {showcaseProjects.length === 0 && (
              <p className="col-span-3 text-center text-sm text-gray-400">Belum ada proyek showcase</p>
            )}
            {showcaseProjects.map((project) => (
              <div key={project.id} className="group overflow-hidden rounded-xl border border-surface-border bg-white shadow-sm hover:shadow-md">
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
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-surface-border p-2 hover:bg-surface-hover disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium ${p === page ? 'bg-primary text-white' : 'border border-surface-border hover:bg-surface-hover'}`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-lg border border-surface-border p-2 hover:bg-surface-hover disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function UsersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Tag, Wrench, Mail, Play, CheckCircle, ArrowLeft } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { apiFetch } from '@/lib/utils';
import type { Project } from '@/types';

const fallbackDetailImages = [
  '/images/project-detail-1.jpg',
  '/images/project-detail-2.jpg',
  '/images/project-detail-3.jpg',
  '/images/project-detail-4.jpg',
];

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    async function fetchProject() {
      try {
        setLoading(true);
        setError(null);
        const res = await apiFetch(`/projects/${id}`);
        setProject(res);
      } catch (err) {
        if (err instanceof Error && (err.message.includes('not found') || err.message.includes('404'))) {
          setError('Proyek tidak ditemukan.');
        } else {
          setError(err instanceof Error ? err.message : 'Gagal memuat data proyek.');
        }
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchProject();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-white">
        <div className="border-b border-surface-border bg-white">
          <div className="container-main py-10 animate-pulse space-y-4">
            <div className="h-6 w-32 rounded bg-gray-200" />
            <div className="h-10 w-3/4 rounded bg-gray-200" />
            <div className="flex gap-8">
              <div className="h-12 w-40 rounded bg-gray-200" />
              <div className="h-12 w-40 rounded bg-gray-200" />
              <div className="h-12 w-40 rounded bg-gray-200" />
            </div>
          </div>
        </div>
        <div className="container-main py-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 animate-pulse">
            <div className="lg:col-span-2 space-y-6">
              <div className="aspect-[16/9] rounded-xl bg-gray-200" />
              <div className="space-y-3">
                <div className="h-6 w-40 rounded bg-gray-200" />
                <div className="h-4 w-full rounded bg-gray-200" />
                <div className="h-4 w-full rounded bg-gray-200" />
                <div className="h-4 w-2/3 rounded bg-gray-200" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-64 rounded-xl bg-gray-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="bg-white">
        <div className="container-main py-20 text-center">
          <p className="text-xl font-semibold text-gray-900">{error || 'Proyek tidak ditemukan.'}</p>
          <Link
            href="/e-showcase"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-800"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke E-Showcase
          </Link>
        </div>
      </div>
    );
  }

  const allImages = project.images && project.images.length > 0
    ? project.images.sort((a, b) => a.order - b.order)
    : [];
  const mainImageUrl = allImages.length > 0
    ? allImages[selectedImage]?.url
    : project.thumbnailUrl || fallbackDetailImages[0];
  const members = project.members?.map((m) => m.fullName).join(', ') || '-';
  const supervisorName = project.supervisor?.fullName || project.group?.supervisor?.fullName || '-';
  const tools = project.tools || [];
  const features = project.features || [];

  const datePublished = project.createdAt
    ? new Date(project.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '-';

  return (
    <div className="bg-white">
      {/* Header */}
      <div className="border-b border-surface-border bg-white">
        <div className="container-main py-10">
          <Badge variant="error" className="bg-red-500 text-white text-xs">
            {project.category}
          </Badge>
          <h1 className="mt-4 text-4xl font-black leading-tight text-gray-900 lg:text-5xl">
            {project.title}
          </h1>
          <div className="mt-6 flex flex-wrap gap-8 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Students</p>
              <p className="mt-1 font-medium text-gray-900">{members}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Supervisor</p>
              <p className="mt-1 font-medium text-gray-900">{supervisorName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Batch Year</p>
              <p className="mt-1 font-medium text-gray-900">{project.batchYear}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-main py-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Main Image */}
            <div className="aspect-[16/9] overflow-hidden rounded-xl bg-gradient-to-br from-gray-200 to-gray-300">
              {mainImageUrl ? (
                <Image
                  src={mainImageUrl}
                  alt={project.title}
                  width={960}
                  height={540}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400">
                  <svg className="h-20 w-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {allImages.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {allImages.slice(0, 4).map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(i)}
                    className={`aspect-[16/10] rounded-lg overflow-hidden relative ${
                      selectedImage === i ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.caption || `Image ${i + 1}`}
                      width={240}
                      height={150}
                      className="h-full w-full object-cover"
                    />
                    {i === 3 && allImages.length > 4 && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-semibold text-white">
                        +{allImages.length - 4} Photos
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Fallback gallery when no images from API */}
            {allImages.length === 0 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {fallbackDetailImages.map((src, i) => (
                  <div key={i} className="aspect-[16/10] rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 relative overflow-hidden">
                    <Image
                      src={src}
                      alt={`Detail ${i + 1}`}
                      width={240}
                      height={150}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Description */}
            <div className="mt-10">
              <h2 className="text-xl font-bold text-primary">Deskripsi Singkat</h2>
              <p className="mt-4 leading-relaxed text-gray-600 whitespace-pre-line">{project.description}</p>
            </div>

            {/* Features */}
            {features.length > 0 && (
              <div className="mt-10 rounded-xl bg-surface-muted p-6">
                <h2 className="text-xl font-bold text-gray-900">Fitur Proyek</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {features.map((feature) => (
                    <div key={feature.id} className="flex gap-3">
                      <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-status-success" />
                      <div>
                        <p className="font-semibold text-gray-900">{feature.title}</p>
                        <p className="text-sm text-gray-500">{feature.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="rounded-xl border border-surface-border p-6">
              <h3 className="text-lg font-bold text-primary">Information Details</h3>
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <div className="flex flex-1 justify-between">
                    <span className="text-sm text-gray-500">Date Published</span>
                    <span className="text-sm font-semibold">{datePublished}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Tag className="h-5 w-5 text-gray-400" />
                  <div className="flex flex-1 justify-between">
                    <span className="text-sm text-gray-500">Category</span>
                    <span className="text-sm font-semibold">{project.category}</span>
                  </div>
                </div>
                {tools.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3">
                      <Wrench className="h-5 w-5 text-gray-400" />
                      <span className="text-sm text-gray-500">Tools & Hardware</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 pl-8">
                      {tools.map((tool) => (
                        <Badge key={tool.id} variant="outline" className="text-xs">
                          {tool.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-3">
                <Button className="w-full gap-2">
                  <Mail className="h-4 w-4" /> Contact
                </Button>
                {project.videoUrl && (
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={() => window.open(project.videoUrl!, '_blank')}
                  >
                    <Play className="h-4 w-4" /> Tonton Video di YouTube
                  </Button>
                )}
                {!project.videoUrl && (
                  <Button variant="outline" className="w-full gap-2" disabled>
                    <Play className="h-4 w-4" /> Video belum tersedia
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

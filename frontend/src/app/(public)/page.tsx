'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/utils';
import type { Project } from '@/types';

const categories = ['All Categories', 'Engineering', 'Computer Science', 'Design Arts', 'Biotechnology'];

const fallbackImages = ['/images/project-1.jpg', '/images/project-2.jpg', '/images/homepage-featured-1.jpg'];

const categoryColors: Record<string, string> = {
  'ELECTRICAL ENGINEERING': 'text-primary',
  'MECHANICAL SYSTEMS': 'text-accent',
  'COMPUTER SCIENCE': 'text-red-600',
};

export default function HomePage() {
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        setLoading(true);
        const res = await apiFetch('/projects/showcase?limit=3');
        setFeaturedProjects(res.data ?? res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div className="container-main grid min-h-[520px] grid-cols-1 items-center gap-8 py-16 lg:grid-cols-2">
          <div>
            <h1 className="text-5xl font-black leading-tight text-gray-900 lg:text-6xl">
              Simponi DTEO
            </h1>
            <p className="mt-4 text-lg text-gray-600">
              Sistem Monitoring <em>Project Based Learning</em> dan <em>Innovation Showcase</em> Mahasiswa
            </p>
            <Link
              href="/e-showcase"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-800"
            >
              Explore Projects
            </Link>
          </div>
          <div className="relative hidden lg:block">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200">
              <div className="flex h-full items-center justify-center text-primary-400">
                <svg className="h-32 w-32 opacity-30" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Section */}
      <section className="bg-surface-muted py-10">
        <div className="container-main">
          <div className="mx-auto max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search projects by title, topic, or keyword..."
                className="w-full rounded-xl border border-surface-border bg-white py-3.5 pl-12 pr-4 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {categories.map((cat, i) => (
              <button
                key={cat}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  i === 0
                    ? 'bg-primary text-white'
                    : 'border border-surface-border bg-white text-gray-600 hover:bg-surface-hover'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Exhibits */}
      <section className="bg-white py-16">
        <div className="container-main">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Featured Exhibits</h2>
              <div className="mt-2 h-1 w-12 rounded-full bg-accent" />
            </div>
            <Link href="/e-showcase" className="flex items-center gap-1 text-sm font-medium text-gray-900 hover:text-primary">
              View All Projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading && (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-surface-border bg-white shadow-sm animate-pulse">
                  <div className="aspect-[16/10] bg-gray-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-24 rounded bg-gray-200" />
                    <div className="h-5 w-3/4 rounded bg-gray-200" />
                    <div className="h-4 w-full rounded bg-gray-200" />
                  </div>
                  <div className="border-t border-surface-border px-5 py-3">
                    <div className="h-8 w-24 rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="mt-10 rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-medium text-red-700 underline hover:no-underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!loading && !error && (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((project, idx) => {
                const thumbnailSrc = project.thumbnailUrl || fallbackImages[idx % fallbackImages.length];
                const colorClass = categoryColors[project.category?.toUpperCase()] || 'text-primary';
                return (
                  <div key={project.id} className="group overflow-hidden rounded-xl border border-surface-border bg-white shadow-sm transition-shadow hover:shadow-md">
                    <div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-gray-200 to-gray-300">
                      {thumbnailSrc ? (
                        <Image
                          src={thumbnailSrc}
                          alt={project.title}
                          width={640}
                          height={400}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                          <svg className="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <p className={`text-xs font-bold uppercase tracking-wider ${colorClass}`}>
                        {project.category}
                      </p>
                      <h3 className="mt-2 text-lg font-bold text-gray-900">{project.title}</h3>
                      <p className="mt-1 text-sm text-gray-500 line-clamp-2">{project.description}</p>
                      {project.members && project.members.length > 0 && (
                        <p className="mt-2 text-xs text-gray-400">
                          By {project.members.map((m) => m.fullName).join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between border-t border-surface-border px-5 py-3">
                      <Link
                        href={`/e-showcase/${project.id}`}
                        className="rounded-lg border border-surface-border px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-surface-hover"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && !error && featuredProjects.length === 0 && (
            <div className="mt-10 text-center text-gray-500">
              <p>Belum ada proyek yang dipublikasikan.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

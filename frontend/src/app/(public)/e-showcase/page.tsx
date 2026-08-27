'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Heart, Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { apiFetch } from '@/lib/utils';
import type { Project } from '@/types';

const topics = ['All Topics', 'Artificial Intelligence', 'Sustainable Energy', 'Biomedical Engineering', 'Internet of Things', 'Robotics'];
const batchYears = [2024, 2023, 2022, 2021];

export default function EShowcasePage() {
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [selectedBatchYear, setSelectedBatchYear] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState<Project[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const limit = 9;

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.set('page', String(currentPage));
      params.set('limit', String(limit));

      if (searchQuery.trim()) {
        params.set('search', searchQuery.trim());
      }
      if (selectedTopic !== 'All Topics') {
        params.set('category', selectedTopic);
      }
      if (selectedBatchYear) {
        params.set('batchYear', String(selectedBatchYear));
      }
      if (sortBy) {
        params.set('sort', sortBy);
      }

      const res = await apiFetch(`/projects/showcase?${params.toString()}`);
      const data = res.data ?? res;
      setProjects(Array.isArray(data) ? data : []);
      if (res.totalPages !== undefined) {
        setTotalPages(res.totalPages);
        setTotal(res.total ?? 0);
      } else if (res.meta) {
        setTotalPages(res.meta.totalPages ?? 1);
        setTotal(res.meta.total ?? 0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, selectedTopic, selectedBatchYear, sortBy]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedTopic, selectedBatchYear, sortBy]);

  // Debounce search input
  const [searchInput, setSearchInput] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const paginationPages = () => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('ellipsis');
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push('ellipsis');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="bg-white">
      {/* Header */}
      <div className="border-b border-surface-border bg-white px-6 py-10">
        <div className="container-main">
          <h1 className="text-4xl font-bold text-gray-900">E-Showcase</h1>
          <p className="mt-3 max-w-xl text-gray-500">
            Exploring the intersection of engineering excellence and creative problem solving across all academic departments.
          </p>
        </div>
      </div>

      <div className="container-main py-10">
        <div className="flex gap-10">
          {/* Sidebar Filters */}
          <aside className="hidden w-64 flex-shrink-0 lg:block">
            <div className="space-y-8">
              {/* Search */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Search Projects</h3>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Project name, student..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full rounded-lg border border-surface-border bg-white py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Topics */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Topics</h3>
                <div className="mt-2 space-y-1">
                  {topics.map((topic) => (
                    <button
                      key={topic}
                      onClick={() => setSelectedTopic(topic)}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        selectedTopic === topic
                          ? 'bg-primary text-white font-medium'
                          : 'text-gray-600 hover:bg-surface-hover'
                      }`}
                    >
                      {topic}
                      {selectedTopic === topic && topic === 'All Topics' && ' ✓'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Batch Year */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Batch Year</h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {batchYears.map((year) => (
                    <button
                      key={year}
                      onClick={() => setSelectedBatchYear(selectedBatchYear === year ? null : year)}
                      className={`rounded-lg border px-3 py-2 text-center text-sm transition-colors ${
                        selectedBatchYear === year
                          ? 'border-primary bg-primary text-white font-medium'
                          : 'border-surface-border text-gray-600 hover:bg-surface-hover'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Sort By</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-gray-600 focus:border-primary focus:outline-none"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="a-z">A-Z</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Project Grid */}
          <div className="flex-1">
            {loading && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="overflow-hidden rounded-xl border border-surface-border bg-white shadow-sm animate-pulse">
                    <div className="aspect-[16/10] bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 w-20 rounded bg-gray-200" />
                      <div className="h-5 w-3/4 rounded bg-gray-200" />
                      <div className="h-3 w-1/2 rounded bg-gray-200" />
                    </div>
                    <div className="border-t border-surface-border px-4 py-3">
                      <div className="h-8 w-24 rounded bg-gray-200" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="text-red-600">{error}</p>
                <button
                  onClick={() => fetchProjects()}
                  className="mt-3 text-sm font-medium text-red-700 underline hover:no-underline"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {!loading && !error && (
              <>
                {projects.length === 0 ? (
                  <div className="py-20 text-center text-gray-500">
                    <p className="text-lg">Tidak ada proyek ditemukan.</p>
                    <p className="mt-1 text-sm">Coba ubah filter atau kata kunci pencarian.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {projects.map((project) => {
                      const authors = project.members?.map((m) => m.fullName).join(', ') || '-';
                      return (
                        <div key={project.id} className="group overflow-hidden rounded-xl border border-surface-border bg-white shadow-sm transition-shadow hover:shadow-md">
                          <div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-gray-200 to-gray-300">
                            {project.thumbnailUrl ? (
                              <Image
                                src={project.thumbnailUrl}
                                alt={project.title}
                                width={640}
                                height={400}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-gray-400">
                                <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                          </div>
                          <div className="p-4">
                            <div className="flex items-center justify-between">
                              <Badge variant="primary">
                                {project.category}
                              </Badge>
                              <Bookmark className="h-4 w-4 text-gray-400" />
                            </div>
                            <h3 className="mt-2 text-base font-bold text-primary">{project.title}</h3>
                            <p className="mt-1 text-xs text-gray-500">By {authors}</p>
                          </div>
                          <div className="flex items-center justify-between border-t border-surface-border px-4 py-3">
                            <Link
                              href={`/e-showcase/${project.id}`}
                              className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-800"
                            >
                              Detail Project
                            </Link>
                            <button className="text-gray-400 hover:text-red-500">
                              <Heart className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="rounded-lg border border-surface-border p-2 hover:bg-surface-hover disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {paginationPages().map((page, idx) =>
                      page === 'ellipsis' ? (
                        <span key={`ellipsis-${idx}`} className="px-1 text-gray-400">...</span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`rounded-lg px-3.5 py-2 text-sm font-medium ${
                            page === currentPage ? 'bg-primary text-white' : 'border border-surface-border hover:bg-surface-hover'
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="rounded-lg border border-surface-border p-2 hover:bg-surface-hover disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {total > 0 && (
                  <p className="mt-4 text-center text-sm text-gray-400">
                    Menampilkan {(currentPage - 1) * limit + 1}-{Math.min(currentPage * limit, total)} dari {total} proyek
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

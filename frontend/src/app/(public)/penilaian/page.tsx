'use client';

import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { apiFetch } from '@/lib/utils';
import type { Project } from '@/types';

interface ProjectScore {
  project: Project;
  average: number | null;
  criteria: Record<string, number>;
}

export default function PenilaianPage() {
  const [projectScores, setProjectScores] = useState<ProjectScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchScores() {
      try {
        setLoading(true);
        setError(null);

        // First fetch all published projects
        const res = await apiFetch('/projects/showcase?limit=50');
        const projects: Project[] = res.data ?? res;

        if (!Array.isArray(projects) || projects.length === 0) {
          setProjectScores([]);
          return;
        }

        // Then fetch average scores for each project
        const scores = await Promise.all(
          projects.map(async (project) => {
            try {
              const avgRes = await apiFetch(`/assessments/project/${project.id}/average`);
              return {
                project,
                average: avgRes.average ?? avgRes.score ?? null,
                criteria: avgRes.criteria ?? {},
              };
            } catch {
              // If no assessments yet, return null score
              return {
                project,
                average: null,
                criteria: {},
              };
            }
          })
        );

        // Sort by average score descending, nulls last
        scores.sort((a, b) => {
          if (a.average === null && b.average === null) return 0;
          if (a.average === null) return 1;
          if (b.average === null) return -1;
          return b.average - a.average;
        });

        setProjectScores(scores);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat data penilaian.');
      } finally {
        setLoading(false);
      }
    }
    fetchScores();
  }, []);

  const defaultCriteriaLabels = ['Inovasi', 'Teknis', 'Presentasi', 'Dokumentasi'];

  return (
    <div className="bg-white">
      <div className="border-b border-surface-border bg-white">
        <div className="container-main py-10">
          <h1 className="text-4xl font-bold text-gray-900">Penilaian</h1>
          <p className="mt-3 max-w-xl text-gray-500">
            Lihat dan pantau hasil penilaian proyek dari para kurator dan dosen pembimbing.
          </p>
        </div>
      </div>

      <div className="container-main py-10">
        <div className="mx-auto max-w-3xl space-y-6">
          {loading && (
            <>
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-surface-border p-6 animate-pulse">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="h-5 w-2/3 rounded bg-gray-200" />
                      <div className="h-4 w-1/3 rounded bg-gray-200" />
                    </div>
                    <div className="h-8 w-16 rounded-full bg-gray-200" />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[1, 2, 3, 4].map((j) => (
                      <div key={j} className="rounded-lg bg-surface-muted p-3 text-center">
                        <div className="h-3 w-12 mx-auto rounded bg-gray-200" />
                        <div className="mt-2 h-6 w-8 mx-auto rounded bg-gray-200" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-medium text-red-700 underline hover:no-underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!loading && !error && projectScores.length === 0 && (
            <div className="py-20 text-center text-gray-500">
              <p className="text-lg">Belum ada data penilaian.</p>
            </div>
          )}

          {!loading && !error && projectScores.map((item) => {
            const members = item.project.members?.map((m) => m.fullName).join(', ') || '-';
            const criteriaKeys = Object.keys(item.criteria).length > 0
              ? Object.keys(item.criteria)
              : defaultCriteriaLabels;

            return (
              <div key={item.project.id} className="rounded-xl border border-surface-border p-6 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{item.project.title}</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      By {members} &bull; {item.project.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-bold text-primary">
                      {item.average !== null ? item.average.toFixed(1) : '-'}
                    </span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {criteriaKeys.map((criteria) => (
                    <div key={criteria} className="rounded-lg bg-surface-muted p-3 text-center">
                      <p className="text-xs text-gray-500 capitalize">{criteria}</p>
                      <p className="mt-1 text-lg font-bold text-gray-900">
                        {item.criteria[criteria] !== undefined
                          ? Math.round(item.criteria[criteria])
                          : '-'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

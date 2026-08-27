'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Assessment, Project, Group } from '@/types';

function ProgressBar({ value, max }: { value: number | null; max: number }) {
  if (value === null) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2.5 rounded-full bg-gray-100">
          <div className="h-2.5 rounded-full bg-gray-200" style={{ width: '0%' }} />
        </div>
        <span className="text-sm text-gray-400 w-12 text-right">-</span>
      </div>
    );
  }

  const pct = (value / max) * 100;
  let barColor = 'bg-primary';
  if (pct >= 90) barColor = 'bg-green-500';
  else if (pct >= 75) barColor = 'bg-primary';
  else if (pct >= 60) barColor = 'bg-amber-500';
  else barColor = 'bg-red-500';

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2.5 rounded-full bg-gray-100">
        <div
          className={`h-2.5 rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-bold text-gray-900 w-12 text-right">{value}/{max}</span>
    </div>
  );
}

export default function RubrikNilaiPage() {
  const user = useAuthUser();
  const router = useRouter();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        // Get user's project first
        const projectsRes = await apiFetch('/projects');
        const projects: Project[] = Array.isArray(projectsRes) ? projectsRes : projectsRes.data || [];
        const myProject = projects[0] || null;
        setProject(myProject);

        if (myProject) {
          const assessRes = await apiFetch(`/assessments/project/${myProject.id}`);
          const assessList: Assessment[] = Array.isArray(assessRes) ? assessRes : assessRes.data || [];
          setAssessments(assessList);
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
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  // Compute scores from assessments
  const totalAssessments = assessments.length;
  const assessmentsWithScore = assessments.filter((a) => a.score !== null && a.score !== undefined);
  const currentScore = assessmentsWithScore.length > 0
    ? assessmentsWithScore.reduce((sum, a) => sum + a.score, 0) / assessmentsWithScore.length
    : 0;

  return (
    <div className="container-main py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <Link
          href="/dashboard/mahasiswa"
          className="rounded-lg p-1.5 text-gray-400 hover:bg-surface-hover hover:text-gray-600 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rubrik Nilai Mahasiswa</h1>
          <p className="mt-1 text-gray-500">
            Penilaian proyek {project?.title || 'PjBL'} untuk kelompok Anda
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Summary Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary-100 p-2.5">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Penilaian</p>
              <p className="text-xl font-bold text-gray-900">{totalAssessments}</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2.5">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Sudah Dinilai</p>
              <p className="text-xl font-bold text-gray-900">
                {assessmentsWithScore.length}/{totalAssessments}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2.5">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Proyek</p>
              <p className="text-xl font-bold text-gray-900 truncate">{project?.title || '-'}</p>
            </div>
          </div>
        </Card>

        <Card className="bg-primary p-5 text-white border-primary">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
            Rata-rata Nilai
          </p>
          <p className="mt-1 text-3xl font-black">{currentScore > 0 ? currentScore.toFixed(1) : '-'}</p>
          <p className="text-xs text-white/60">dari penilaian yang tersedia</p>
        </Card>
      </div>

      {/* Assessment List */}
      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Detail Penilaian</h2>
              <p className="text-sm text-gray-500">
                Penilaian dari dosen untuk setiap komponen proyek
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {assessments.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-400">
              Belum ada penilaian untuk proyek ini
            </div>
          ) : (
            <div className="space-y-4">
              {assessments.map((assessment) => (
                <div
                  key={assessment.id}
                  className="rounded-xl border border-surface-border p-5 hover:shadow-sm transition-shadow"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className={`mt-0.5 rounded-lg p-2 ${
                        assessment.score >= 80 ? 'bg-green-100' : assessment.score >= 60 ? 'bg-amber-100' : 'bg-gray-100'
                      }`}>
                        {assessment.score >= 80 ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : assessment.score >= 60 ? (
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                        ) : (
                          <Info className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900">
                          Penilaian oleh {assessment.assessor?.fullName || 'Dosen'}
                        </h3>
                        {assessment.feedback && (
                          <p className="mt-1 text-sm text-gray-500">{assessment.feedback}</p>
                        )}
                        <p className="mt-1 text-xs text-gray-400">
                          {new Date(assessment.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="rounded-full bg-surface-muted px-3 py-1 text-sm font-bold text-gray-900">
                        {assessment.score}/100
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <ProgressBar value={assessment.score} max={100} />
                  </div>

                  {/* Criteria breakdown if available */}
                  {assessment.criteria && Object.keys(assessment.criteria).length > 0 && (
                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {Object.entries(assessment.criteria).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{key}</span>
                          <span className="font-semibold text-gray-900">{value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

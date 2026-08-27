'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Award, TrendingUp, Star } from 'lucide-react';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Assessment, Project, Group } from '@/types';

function ScoreRing({ score, size = 160 }: { score: number; size?: number }) {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const center = size / 2;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#E5E7EB" strokeWidth="12" />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#0D3B7A"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-black text-gray-900">{score.toFixed(1)}</span>
        <span className="text-xs text-gray-500">dari 100</span>
      </div>
    </div>
  );
}

function ScoreBar({ score, maxScore }: { score: number; maxScore: number }) {
  const pct = (score / maxScore) * 100;
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 rounded-full bg-gray-100">
        <div
          className="h-2 rounded-full bg-primary transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-bold text-gray-900 w-8 text-right">{score}</span>
    </div>
  );
}

export default function ProjectCharterPage() {
  const user = useAuthUser();
  const router = useRouter();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [averageScore, setAverageScore] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const [projectsRes, groupsRes] = await Promise.all([
          apiFetch('/projects'),
          apiFetch('/groups/my-groups'),
        ]);

        const projects: Project[] = Array.isArray(projectsRes) ? projectsRes : projectsRes.data || [];
        const myProject = projects[0] || null;
        setProject(myProject);

        const groups: Group[] = Array.isArray(groupsRes) ? groupsRes : groupsRes.data || [];
        setGroup(groups[0] || null);

        if (myProject) {
          const [assessRes, avgRes] = await Promise.all([
            apiFetch(`/assessments/project/${myProject.id}`),
            apiFetch(`/assessments/project/${myProject.id}/average`).catch(() => null),
          ]);

          const assessList: Assessment[] = Array.isArray(assessRes) ? assessRes : assessRes.data || [];
          setAssessments(assessList);

          if (avgRes !== null) {
            setAverageScore(typeof avgRes === 'number' ? avgRes : avgRes.average ?? 0);
          } else if (assessList.length > 0) {
            const avg = assessList.reduce((sum, a) => sum + a.score, 0) / assessList.length;
            setAverageScore(avg);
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
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  const highestScore = assessments.length > 0 ? Math.max(...assessments.map((a) => a.score)) : 0;
  const members = group?.members || project?.members || [];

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
          <h1 className="text-3xl font-bold text-gray-900">Ringkasan Penilaian Proyek</h1>
          <p className="mt-1 text-gray-500">
            Evaluasi proyek {project?.title || 'PjBL'} - {group?.name || 'Kelompok Anda'}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Top Section: Overall Score */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="flex flex-col items-center justify-center p-8">
          <div className="flex items-center gap-2 mb-4">
            <Award className="h-5 w-5 text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">Nilai Keseluruhan</h2>
          </div>
          <ScoreRing score={averageScore} size={180} />
          <div className="mt-6 flex items-center gap-3">
            {averageScore >= 75 && (
              <Badge variant="success">
                <TrendingUp className="mr-1 h-3 w-3" />
                Performa Baik
              </Badge>
            )}
          </div>
        </Card>

        {/* Assessment Summary */}
        <Card className="p-8">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">Ringkasan Penilaian</h2>
          {assessments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Belum ada penilaian</p>
          ) : (
            <div className="space-y-4">
              {assessments.map((assessment) => (
                <div key={assessment.id} className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {assessment.assessor?.fullName || 'Penilai'}
                    </p>
                    {assessment.feedback && (
                      <p className="text-xs text-gray-400 truncate">{assessment.feedback}</p>
                    )}
                  </div>
                  <span className="text-lg font-bold text-primary shrink-0">{assessment.score}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Score Components Table */}
      {assessments.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Detail Penilaian</h2>
                <p className="text-sm text-gray-500">Rincian skor dari setiap penilai</p>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                <span className="text-sm font-semibold text-gray-700">Nilai Tertinggi: {highestScore}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-surface-border">
                    <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Penilai</th>
                    <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Feedback</th>
                    <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-gray-400 w-48">Nilai</th>
                    <th className="pb-3 text-center text-xs font-bold uppercase tracking-wider text-gray-400 w-28">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {assessments.map((assessment) => (
                    <tr key={assessment.id} className="hover:bg-surface-hover transition-colors">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-gray-900">{assessment.assessor?.fullName || 'Penilai'}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(assessment.createdAt).toLocaleDateString('id-ID')}
                        </p>
                      </td>
                      <td className="py-4 pr-4">
                        <p className="text-sm text-gray-600">{assessment.feedback || '-'}</p>
                      </td>
                      <td className="py-4 pr-4">
                        <ScoreBar score={assessment.score} maxScore={100} />
                      </td>
                      <td className="py-4 text-center">
                        <span className="text-sm font-bold text-primary">{assessment.score}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-primary/20">
                    <td className="pt-4 font-bold text-gray-900">Rata-rata</td>
                    <td className="pt-4" />
                    <td className="pt-4" />
                    <td className="pt-4 text-center">
                      <span className="text-lg font-black text-primary">{averageScore.toFixed(1)}</span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Team Section */}
      {members.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-lg font-bold text-gray-900">Anggota Tim</h2>
            <p className="text-sm text-gray-500">Anggota yang berkontribusi dalam proyek ini</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {members.map((member) => {
                const colors = ['bg-primary', 'bg-blue-600', 'bg-green-600', 'bg-amber-600', 'bg-purple-600'];
                const colorIdx = member.fullName.charCodeAt(0) % colors.length;
                const initials = member.fullName
                  .split(' ')
                  .map((n) => n.charAt(0))
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={member.id}
                    className="flex flex-col items-center rounded-xl border border-surface-border p-5 text-center hover:shadow-md transition-shadow"
                  >
                    <div className={`flex h-14 w-14 items-center justify-center rounded-full text-white font-bold text-lg ${colors[colorIdx]}`}>
                      {initials}
                    </div>
                    <p className="mt-3 text-sm font-bold text-gray-900">{member.fullName}</p>
                    <p className="mt-1 text-xs text-gray-400">{member.nim || member.email}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

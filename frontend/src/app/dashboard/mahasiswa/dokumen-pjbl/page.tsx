'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Eye,
  ArrowLeft,
  UploadCloud,
} from 'lucide-react';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch, API_URL } from '@/lib/utils';
import type { Document, Group } from '@/types';

const docTypeLabels: Record<string, string> = {
  CHARTER: 'Project Charter',
  LOGBOOK: 'Logbook',
  REPORT: 'Laporan Akhir',
  CORRELATION: 'Korelasi Mata Kuliah',
};

const docTypeDescriptions: Record<string, string> = {
  CHARTER: 'Dokumen perencanaan dan ruang lingkup proyek PjBL',
  LOGBOOK: 'Catatan aktivitas mingguan selama pelaksanaan proyek',
  REPORT: 'Laporan lengkap hasil proyek PjBL akhir semester',
  CORRELATION: 'Dokumen keterkaitan proyek dengan mata kuliah terkait',
};

function CircularProgress({ percent }: { percent: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="140" height="140" viewBox="0 0 128 128" className="-rotate-90">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="#E5E7EB" strokeWidth="10" />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#0D3B7A"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-black text-gray-900">{percent}%</span>
        <span className="text-xs text-gray-500">Selesai</span>
      </div>
    </div>
  );
}

export default function DokumenPjBLPage() {
  const user = useAuthUser();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function fetchData() {
    try {
      const groupsRes = await apiFetch('/groups/my-groups');
      const groups: Group[] = Array.isArray(groupsRes) ? groupsRes : groupsRes.data || [];
      const myGroup = groups[0] || null;
      setGroup(myGroup);

      if (myGroup) {
        const docsRes = await apiFetch(`/documents/group/${myGroup.id}`);
        const docsList: Document[] = Array.isArray(docsRes) ? docsRes : docsRes.data || [];
        setDocuments(docsList);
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

  useEffect(() => {
    fetchData();
  }, [router]);

  async function handleUpload(docId: string, file: File) {
    setUploading(docId);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_URL}/documents/${docId}/upload`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ message: 'Upload gagal' }));
        throw new Error(errData.message || 'Upload gagal');
      }

      // Refresh documents
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upload gagal';
      alert(message);
    } finally {
      setUploading(null);
    }
  }

  function triggerFileInput(docId: string) {
    setUploadTargetId(docId);
    fileInputRef.current?.click();
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file && uploadTargetId) {
      handleUpload(uploadTargetId, file);
    }
    e.target.value = '';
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

  const completedCount = documents.filter((d) => d.status !== 'NOT_UPLOADED').length;
  const totalCount = documents.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Find nearest deadline from pending docs
  const pendingDocs = documents.filter((d) => d.status === 'NOT_UPLOADED');

  return (
    <div className="container-main py-8">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.docx,.xlsx"
        onChange={handleFileSelect}
      />

      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <Link
          href="/dashboard/mahasiswa"
          className="rounded-lg p-1.5 text-gray-400 hover:bg-surface-hover hover:text-gray-600 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dokumen PjBL</h1>
          <p className="mt-1 text-gray-500">
            Kelola dan unggah dokumen Project-Based Learning untuk {group?.name || 'kelompok Anda'}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center p-8">
          <CircularProgress percent={progressPercent} />
          <p className="mt-4 text-sm font-semibold text-gray-700">Progress Dokumen</p>
          <p className="text-xs text-gray-400">
            {completedCount} dari {totalCount} dokumen terunggah
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Ringkasan Status</h3>
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">Terunggah</p>
                <p className="text-xs text-gray-400">{completedCount} dokumen selesai</p>
              </div>
              <span className="text-2xl font-bold text-green-600">{completedCount}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-100 p-2">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">Menunggu</p>
                <p className="text-xs text-gray-400">
                  {totalCount - completedCount} dokumen belum diunggah
                </p>
              </div>
              <span className="text-2xl font-bold text-amber-600">{totalCount - completedCount}</span>
            </div>
          </div>
        </Card>

        <Card className="bg-primary p-6 text-white border-primary">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Info Kelompok</p>
          <p className="mt-3 text-2xl font-bold">{group?.name || '-'}</p>
          <p className="mt-1 text-sm text-white/70">Semester {group?.semester || '-'}</p>
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
            <AlertCircle className="h-4 w-4 text-amber-300" />
            <p className="text-xs text-white/80">Pastikan semua dokumen terunggah sebelum deadline</p>
          </div>
        </Card>
      </div>

      {/* Document Table */}
      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Daftar Dokumen</h2>
              <p className="text-sm text-gray-500">Unggah dokumen sesuai dengan jenis yang diperlukan</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Jenis Dokumen</th>
                  <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Status</th>
                  <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-gray-400">File</th>
                  <th className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Tanggal</th>
                  <th className="pb-3 text-right text-xs font-bold uppercase tracking-wider text-gray-400">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {documents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-gray-400">
                      Belum ada dokumen untuk kelompok ini
                    </td>
                  </tr>
                )}
                {documents.map((doc) => {
                  const isUploaded = doc.status !== 'NOT_UPLOADED';
                  return (
                    <tr
                      key={doc.id}
                      className={`transition-colors ${
                        dragOverId === doc.id ? 'bg-primary-50' : 'hover:bg-surface-hover'
                      }`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverId(doc.id);
                      }}
                      onDragLeave={() => setDragOverId(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverId(null);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleUpload(doc.id, file);
                      }}
                    >
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className={`rounded-lg p-2 ${isUploaded ? 'bg-green-100' : 'bg-gray-100'}`}>
                            <FileText className={`h-5 w-5 ${isUploaded ? 'text-green-600' : 'text-gray-400'}`} />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{docTypeLabels[doc.type] || doc.type}</p>
                            <p className="text-xs text-gray-400">{docTypeDescriptions[doc.type] || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        {doc.status === 'APPROVED' ? (
                          <Badge variant="success">Disetujui</Badge>
                        ) : doc.status === 'SUBMITTED' ? (
                          <Badge variant="info">Terunggah</Badge>
                        ) : (
                          <Badge variant="warning">Menunggu</Badge>
                        )}
                      </td>
                      <td className="py-4 pr-4">
                        {doc.fileUrl ? (
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              {doc.fileUrl.split('/').pop() || 'File'}
                            </p>
                            {doc.submittedAt && (
                              <p className="text-xs text-gray-400">
                                {new Date(doc.submittedAt).toLocaleDateString('id-ID')}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-400 italic">Belum ada file</p>
                        )}
                      </td>
                      <td className="py-4 pr-4">
                        {doc.submittedAt ? (
                          <p className="text-sm text-gray-700">
                            {new Date(doc.submittedAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </p>
                        ) : (
                          <p className="text-sm text-gray-400">-</p>
                        )}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center justify-end gap-2">
                          {uploading === doc.id ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                          ) : isUploaded ? (
                            <>
                              {doc.fileUrl && (
                                <a
                                  href={doc.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-lg p-2 text-gray-400 hover:bg-surface-hover hover:text-primary transition-colors"
                                >
                                  <Eye className="h-4 w-4" />
                                </a>
                              )}
                              <Button variant="outline" size="sm" onClick={() => triggerFileInput(doc.id)}>
                                <Upload className="h-3.5 w-3.5" />
                                Ganti File
                              </Button>
                            </>
                          ) : (
                            <Button size="sm" onClick={() => triggerFileInput(doc.id)}>
                              <Upload className="h-3.5 w-3.5" />
                              Upload
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

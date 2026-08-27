'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Activity,
  Clock,
  Download,
  Plus,
  Paperclip,
  ChevronDown,
  Image as ImageIcon,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { LogbookEntry, Group } from '@/types';

type CategoryKey = 'Development' | 'Meeting' | 'Research';

const categoryColors: Record<CategoryKey, { variant: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'outline'; label: string }> = {
  Development: { variant: 'primary', label: 'Development' },
  Meeting: { variant: 'success', label: 'Meeting' },
  Research: { variant: 'info', label: 'Research' },
};

export default function LogbookPage() {
  const user = useAuthUser();
  const router = useRouter();
  const [entries, setEntries] = useState<LogbookEntry[]>([]);
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', category: 'Development' as CategoryKey });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function fetchData() {
    try {
      const groupsRes = await apiFetch('/groups/my-groups');
      const groups: Group[] = Array.isArray(groupsRes) ? groupsRes : groupsRes.data || [];
      const myGroup = groups[0] || null;
      setGroup(myGroup);

      if (myGroup) {
        const logbookRes = await apiFetch(`/logbook/group/${myGroup.id}`);
        const logbookList: LogbookEntry[] = Array.isArray(logbookRes) ? logbookRes : logbookRes.data || [];
        setEntries(logbookList);

        // Auto-select the latest week
        if (logbookList.length > 0) {
          const maxWeek = Math.max(...logbookList.map((e) => e.week));
          setSelectedWeek(maxWeek);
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

  useEffect(() => {
    fetchData();
  }, [router]);

  async function handleSubmitEntry() {
    if (!formData.title.trim() || !formData.description.trim()) return;
    setSubmitting(true);
    try {
      await apiFetch('/logbook', {
        method: 'POST',
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          category: formData.category,
          date: new Date().toISOString(),
          groupId: group?.id,
        }),
      });
      setShowForm(false);
      setFormData({ title: '', description: '', category: 'Development' });
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal menambah entri';
      alert(message);
    } finally {
      setSubmitting(false);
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

  // Build week list from entries
  const weekSet = new Set(entries.map((e) => e.week));
  const weeks = Array.from(weekSet).sort((a, b) => b - a);
  if (weeks.length === 0) weeks.push(1);
  if (selectedWeek === null && weeks.length > 0) {
    // will be set via useEffect above
  }

  const filteredEntries = selectedWeek !== null
    ? entries.filter((e) => e.week === selectedWeek)
    : entries;

  const totalEntries = entries.length;
  const latestDate = entries.length > 0
    ? new Date(entries.reduce((a, b) => new Date(a.date) > new Date(b.date) ? a : b).date)
    : null;
  const currentWeek = weeks[0] || 1;

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
  }

  function getDayLabel(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { weekday: 'long' });
  }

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
          <h1 className="text-3xl font-bold text-gray-900">Logbook Aktivitas</h1>
          <p className="mt-1 text-gray-500">
            Catatan aktivitas harian proyek PjBL {group?.name || 'kelompok Anda'}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Stats Row */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <div className="rounded-lg bg-primary-100 p-3">
            <Calendar className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Progress Semester</p>
            <p className="text-xl font-bold text-gray-900">Minggu {currentWeek}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-5">
          <div className="rounded-lg bg-green-100 p-3">
            <Activity className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Aktivitas</p>
            <p className="text-xl font-bold text-gray-900">{totalEntries} Entri</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-5">
          <div className="rounded-lg bg-amber-100 p-3">
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Aktivitas Terakhir</p>
            <p className="text-xl font-bold text-gray-900">
              {latestDate
                ? latestDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                : '-'}
            </p>
          </div>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="outline">
          <Download className="h-4 w-4" />
          Ekspor Logbook
        </Button>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Tambah Entri Baru
        </Button>
      </div>

      {/* Add Entry Form */}
      {showForm && (
        <Card className="mt-4 p-6">
          <h3 className="text-lg font-bold text-gray-900">Entri Baru</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600">Judul</label>
              <input
                className="w-full rounded-lg border border-surface-border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Judul aktivitas"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600">Deskripsi</label>
              <textarea
                className="w-full rounded-lg border border-surface-border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                rows={3}
                placeholder="Deskripsi detail aktivitas..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600">Kategori</label>
              <select
                className="rounded-lg border border-surface-border bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as CategoryKey })}
              >
                <option value="Development">Development</option>
                <option value="Meeting">Meeting</option>
                <option value="Research">Research</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSubmitEntry} disabled={submitting}>
                {submitting ? 'Menyimpan...' : 'Simpan Entri'}
              </Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Batal</Button>
            </div>
          </div>
        </Card>
      )}

      {/* Main Content: Sidebar + Timeline */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Left Sidebar: Week Filter */}
        <div className="lg:col-span-1">
          <Card className="p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 px-2 mb-3">Filter Minggu</h3>
            <nav className="space-y-1">
              {weeks.map((week) => (
                <button
                  key={week}
                  onClick={() => setSelectedWeek(week)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    selectedWeek === week
                      ? 'bg-primary text-white'
                      : 'text-gray-600 hover:bg-surface-hover'
                  }`}
                >
                  <span>Minggu {String(week).padStart(2, '0')}</span>
                  {week === currentWeek && selectedWeek === week && (
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">Aktif</span>
                  )}
                  {week === currentWeek && selectedWeek !== week && (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">Aktif</span>
                  )}
                </button>
              ))}
            </nav>
          </Card>
        </div>

        {/* Timeline */}
        <div className="lg:col-span-3 space-y-6">
          {filteredEntries.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-sm text-gray-400">Belum ada entri untuk minggu ini</p>
            </Card>
          )}
          {filteredEntries.map((entry, index) => (
            <div key={entry.id} className="relative flex gap-6">
              {/* Timeline line & dot */}
              <div className="flex flex-col items-center">
                <div
                  className={`h-4 w-4 rounded-full border-4 ${
                    index === 0 ? 'border-primary bg-white' : 'border-gray-300 bg-white'
                  }`}
                />
                {index < filteredEntries.length - 1 && <div className="flex-1 w-0.5 bg-gray-200" />}
              </div>

              {/* Entry Card */}
              <Card className="flex-1 mb-0 p-6" hoverable>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      {formatDate(entry.date)} &middot; {getDayLabel(entry.date)}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-gray-900">{entry.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {categoryColors[entry.category] && (
                      <Badge variant={categoryColors[entry.category].variant}>
                        {categoryColors[entry.category].label}
                      </Badge>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-gray-600">{entry.description}</p>

                {entry.createdBy && (
                  <div className="mt-3 text-xs text-gray-400">
                    Dibuat oleh: {entry.createdBy.fullName}
                  </div>
                )}

                {/* Attachments */}
                {entry.attachments && entry.attachments.length > 0 && (
                  <div className="mt-4 border-t border-surface-border pt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Lampiran</p>
                    <div className="flex flex-wrap gap-2">
                      {entry.attachments.map((att, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface-muted px-3 py-2 text-xs text-gray-600"
                        >
                          <Paperclip className="h-3.5 w-3.5 text-gray-400" />
                          <span>{typeof att === 'string' ? att : 'Lampiran'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

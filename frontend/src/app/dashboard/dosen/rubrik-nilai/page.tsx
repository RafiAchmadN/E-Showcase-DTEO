'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Pencil,
  Trash2,
  GripVertical,
  Save,
  X,
  Award,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuthUser } from '@/components/auth/AuthGuard';
import { apiFetch } from '@/lib/utils';
import type { Assessment, Group, Project } from '@/types';

interface Criterion {
  id: string;
  name: string;
  description: string;
  weight: number;
}

const defaultCriteria: Criterion[] = [
  { id: '1', name: 'Kualitas Project Charter', description: 'Kelengkapan dan kesesuaian project charter dengan standar yang ditetapkan.', weight: 20 },
  { id: '2', name: 'Konsistensi Logbook', description: 'Keteraturan pengisian logbook mingguan dan kualitas dokumentasi progress.', weight: 15 },
  { id: '3', name: 'Laporan Akhir', description: 'Kualitas penulisan, analisis data, dan kesimpulan dalam laporan akhir kelompok.', weight: 25 },
  { id: '4', name: 'Korelasi Mata Kuliah', description: 'Kemampuan menghubungkan proyek dengan konsep mata kuliah terkait.', weight: 15 },
  { id: '5', name: 'Presentasi dan Demo', description: 'Kemampuan menyampaikan hasil proyek secara lisan dan demonstrasi produk.', weight: 15 },
  { id: '6', name: 'Kerja Tim', description: 'Kontribusi individu dalam kelompok dan kemampuan kolaborasi.', weight: 10 },
];

export default function DosenRubrikNilai() {
  const user = useAuthUser();
  const router = useRouter();
  const [criteria, setCriteria] = useState<Criterion[]>(defaultCriteria);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', weight: 10 });
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const groupsRes = await apiFetch('/groups');
        const groupsList: Group[] = Array.isArray(groupsRes) ? groupsRes : groupsRes.data || [];
        setGroups(groupsList);
      } catch (err: unknown) {
        if (err instanceof Error && (err.message.includes('401') || err.message.toLowerCase().includes('unauthorized'))) {
          router.replace('/login');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [router]);

  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);

  function handleEdit(criterion: Criterion) {
    setEditingId(criterion.id);
    setFormData({ name: criterion.name, description: criterion.description, weight: criterion.weight });
    setShowForm(false);
  }

  function handleSaveEdit() {
    if (!editingId) return;
    setCriteria((prev) =>
      prev.map((c) =>
        c.id === editingId
          ? { ...c, name: formData.name, description: formData.description, weight: formData.weight }
          : c
      )
    );
    setEditingId(null);
    setFormData({ name: '', description: '', weight: 10 });
  }

  function handleDelete(id: string) {
    setCriteria((prev) => prev.filter((c) => c.id !== id));
  }

  function handleAdd() {
    if (!formData.name.trim()) return;
    const newCriterion: Criterion = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      weight: formData.weight,
    };
    setCriteria((prev) => [...prev, newCriterion]);
    setFormData({ name: '', description: '', weight: 10 });
    setShowForm(false);
  }

  function handleCancel() {
    setEditingId(null);
    setShowForm(false);
    setFormData({ name: '', description: '', weight: 10 });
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

  return (
    <div className="container-main py-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Rubrik Penilaian</h1>
          <p className="mt-1 text-gray-500">
            Kelola kriteria dan bobot penilaian untuk proyek PjBL mahasiswa.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg bg-surface-muted px-4 py-2">
            <Award className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-gray-700">
              Total Bobot:{' '}
              <span className={totalWeight === 100 ? 'text-green-600' : 'text-red-500'}>
                {totalWeight}%
              </span>
            </span>
          </div>
          <Button onClick={() => { setShowForm(true); setEditingId(null); setFormData({ name: '', description: '', weight: 10 }); }}>
            <Plus className="h-4 w-4" />
            Tambah Kriteria
          </Button>
        </div>
      </div>

      {groups.length > 0 && (
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
          <span>Kelompok bimbingan: {groups.length} kelompok</span>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Criteria List */}
        <div className="lg:col-span-2 space-y-4">
          {criteria.map((criterion) => (
            <Card key={criterion.id} className="p-5">
              {editingId === criterion.id ? (
                <div className="space-y-4">
                  <Input
                    label="Nama Kriteria"
                    value={formData.name}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600">Deskripsi</label>
                    <textarea
                      className="w-full rounded-lg border border-surface-border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      rows={2}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600">Bobot (%)</label>
                    <div className="flex items-center gap-4">
                      <input type="range" min={5} max={50} step={5} value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })} className="flex-1 accent-primary" />
                      <span className="w-12 text-center text-lg font-bold text-primary">{formData.weight}%</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSaveEdit}>
                      <Save className="h-3.5 w-3.5" /> Simpan
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleCancel}>
                      <X className="h-3.5 w-3.5" /> Batal
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <GripVertical className="mt-1 h-5 w-5 text-gray-300 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{criterion.name}</h3>
                        <Badge variant="info">{criterion.weight}%</Badge>
                      </div>
                      <p className="mt-1 text-sm text-gray-500">{criterion.description}</p>
                      <div className="mt-2 h-2 w-48 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${(criterion.weight / 50) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button onClick={() => handleEdit(criterion)} className="rounded-lg p-2 text-gray-400 hover:bg-primary/5 hover:text-primary" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(criterion.id)} className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500" title="Hapus">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Add Form */}
        <div>
          {showForm && (
            <Card className="sticky top-24 p-6">
              <h3 className="text-lg font-bold text-gray-900">Tambah Kriteria Baru</h3>
              <p className="text-sm text-gray-500">Isi detail kriteria penilaian baru.</p>
              <div className="mt-4 space-y-4">
                <Input
                  label="Nama Kriteria"
                  placeholder="Masukkan nama kriteria"
                  value={formData.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
                />
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600">Deskripsi</label>
                  <textarea
                    className="w-full rounded-lg border border-surface-border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    rows={3}
                    placeholder="Jelaskan kriteria penilaian ini..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-600">Bobot (%)</label>
                  <div className="flex items-center gap-4">
                    <input type="range" min={5} max={50} step={5} value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })} className="flex-1 accent-primary" />
                    <span className="w-12 text-center text-lg font-bold text-primary">{formData.weight}%</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleAdd} className="flex-1">
                    <Plus className="h-3.5 w-3.5" /> Tambahkan
                  </Button>
                  <Button variant="ghost" onClick={handleCancel}>Batal</Button>
                </div>
              </div>
            </Card>
          )}

          {!showForm && !editingId && (
            <Card className="bg-surface-muted p-6 text-center">
              <Award className="mx-auto h-12 w-12 text-gray-300" />
              <p className="mt-3 text-sm text-gray-500">
                Klik &quot;Tambah Kriteria&quot; untuk menambahkan rubrik penilaian baru, atau klik ikon edit pada kriteria yang ada.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

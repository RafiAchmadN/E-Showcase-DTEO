import { Rocket, Handshake, Lightbulb, Shield } from 'lucide-react';

const milestones = [
  { year: '2026', title: 'Platform Launch', description: 'Peluncuran Galeri Proyek DTEO sebagai website yang mendokumentasikan dan menampilkan karya tugas akhir, proyek inovasi, serta hasil riset mahasiswa dalam satu platform terpusat.' },
  { year: '2027', title: 'Industry Collaboration', description: 'Pengembangan fitur kolaborasi dengan mitra industri melalui halaman proyek yang lebih informatif, profil tim, dan kemudahan akses terhadap portofolio mahasiswa untuk membuka peluang kerja sama.' },
  { year: '2028', title: 'Digital Showcase', description: 'Galeri berkembang menjadi media utama untuk memamerkan karya unggulan DTEO secara digital dan mendukung pameran proyek, dengan fitur pencarian, kategori bidang, serta detail proyek yang lebih interaktif.' },
];

const visions = [
  { icon: Shield, title: 'Keunggulan Teknis', description: 'Menjadi barometer standar teknis dalam bidang otomasi dan elektronika, memastikan setiap proyek memenuhi kriteria inovasi yang berkelanjutan.' },
  { icon: Handshake, title: 'Kolaborasi Industri', description: 'Menjembatani gap antara kurikulum akademik dengan kebutuhan industri melalui platform pameran yang terbuka bagi para mitra strategis.' },
];

export default function TentangKamiPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-white">
        <div className="container-main grid min-h-[400px] grid-cols-1 items-center gap-8 py-16 lg:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-white/20 px-4 py-1 text-xs font-semibold uppercase tracking-wider">
              Tentang Kami
            </span>
            <h1 className="mt-4 text-4xl font-black leading-tight lg:text-5xl">
              Tentang<br />SIMPONI DTEO
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80">
              Galeri Proyek bagi inovasi mahasiswa Departemen Teknik Elektro Otomasi. Merayakan karya, riset, dan kolaborasi dalam ekosistem akademik yang prestisius.
            </p>
          </div>
          <div className="hidden lg:block">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-white/10">
              <div className="flex h-full items-center justify-center">
                <Lightbulb className="h-24 w-24 text-white/30" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16">
        <div className="container-main">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div className="flex items-center gap-6 rounded-xl border border-surface-border p-8">
              <div className="rounded-xl bg-primary-50 p-4">
                <Rocket className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-4xl font-black text-primary">500+</p>
                <p className="mt-1 font-semibold text-gray-900">Proyek Inovatif</p>
                <p className="mt-1 text-sm text-gray-500">Dihasilkan melalui riset intensif dan kolaborasi tim mahasiswa.</p>
              </div>
            </div>
            <div className="flex items-center gap-6 rounded-xl border border-surface-border p-8">
              <div className="rounded-xl bg-accent/10 p-4">
                <Handshake className="h-8 w-8 text-accent" />
              </div>
              <div>
                <p className="text-4xl font-black text-primary">100+</p>
                <p className="mt-1 font-semibold text-gray-900">Pengunjung Tahunan</p>
                <p className="mt-1 text-sm text-gray-500">Dari praktisi industri, akademisi, hingga calon mahasiswa berbakat.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="bg-surface-muted py-16">
        <div className="container-main">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-primary">Visi & Misi Kurasi</h2>
            <div className="mx-auto mt-2 h-1 w-12 rounded-full bg-accent" />
          </div>
          <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="space-y-8">
              {visions.map((v, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex-shrink-0">
                    <v.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{v.title}</h3>
                    <p className="mt-1 text-sm text-gray-500">{v.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-gray-200 to-gray-300">
              <div className="flex h-full items-center justify-center text-gray-400">
                <svg className="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16">
        <div className="container-main max-w-2xl">
          <h2 className="text-3xl font-bold text-gray-900">Perjalanan Kami</h2>
          <p className="mt-2 text-gray-500">Dari inisiatif digital menjadi ekosistem kolaborasi proyek unggulan DTEO.</p>
          <div className="relative mt-10 space-y-10 border-l-2 border-primary-200 pl-8">
            {milestones.map((m, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-[41px] top-1 h-3 w-3 rounded-full bg-primary" />
                <p className="text-sm font-bold text-primary">{m.year}</p>
                <h3 className="mt-1 text-lg font-bold text-gray-900">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{m.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

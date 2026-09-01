# Deploy ke cPanel (Node.js Selector)

Panduan ini untuk hosting cPanel yang punya fitur **"Setup Node.js App"** (Node.js
Selector / Passenger). Kalau cPanel kampus tidak punya fitur ini, panduan ini
tidak bisa dipakai — cek dulu ke IT kampus.

## 0. Yang perlu dicek dulu ke IT kampus

- [ ] Ada menu **"Setup Node.js App"** di cPanel? (wajib)
- [ ] Ada akses **SSH / Terminal**? (sangat disarankan, lihat bagian 4)
- [ ] Versi Node.js yang tersedia minimal **Node 18** (Next.js 15 & NestJS 10 butuh ini)
- [ ] Ada **MySQL Databases** di cPanel (hampir pasti ada)

## 1. Struktur deployment

Repo ini punya 2 aplikasi terpisah (`backend/` dan `frontend/`), masing-masing
di-deploy sebagai **Node.js App terpisah** di cPanel, idealnya dengan
subdomain berbeda:

| App | Subdomain contoh | Application Root | Startup File |
|-----|-------------------|-------------------|--------------|
| Backend (API) | `api.domainkamu.ac.id` | `simponi/backend` | `dist/main.js` |
| Frontend (Web) | `simponi.domainkamu.ac.id` | `simponi/frontend` | `server.js` |

Buat 2 subdomain ini dulu di cPanel → **Domains** sebelum lanjut.

## 2. Buat database MySQL

1. cPanel → **MySQL® Databases**
2. Buat database, misal `cpaneluser_simponi`
3. Buat user, misal `cpaneluser_simponi`, catat passwordnya
4. Tambahkan user itu ke database dengan **All Privileges**
5. Catat: host (biasanya `localhost`), nama database, username, password

## 3. Upload kode

Pilih salah satu:

**Opsi A — Git (kalau cPanel punya "Git Version Control")**
```bash
# via cPanel Terminal / SSH, sekali di awal
cd ~
git clone https://github.com/RafiAchmadN/E-Showcase-DTEO.git simponi
```

**Opsi B — Upload manual**
- Zip folder project di laptop (kecualikan `node_modules`, `.next`, `dist`)
- Upload lewat cPanel **File Manager** → extract ke `~/simponi`

## 4. Setup Backend (Node.js App)

1. cPanel → **Setup Node.js App** → **Create Application**
   - Node.js version: 18 atau lebih baru
   - Application mode: `Production`
   - Application root: `simponi/backend`
   - Application URL: pilih subdomain `api.domainkamu.ac.id`
   - Application startup file: `dist/main.js`
2. Klik **Create**
3. Isi **Environment Variables** (di halaman app yang baru dibuat):

   | Key | Value |
   |-----|-------|
   | `DB_TYPE` | `mysql` |
   | `DB_HOST` | `localhost` |
   | `DB_PORT` | `3306` |
   | `DB_NAME` | `cpaneluser_simponi` |
   | `DB_USER` | `cpaneluser_simponi` |
   | `DB_PASSWORD` | *(password dari langkah 2)* |
   | `DB_SYNCHRONIZE` | `true` *(cukup untuk deploy pertama, lalu boleh diganti `false`)* |
   | `JWT_SECRET` | *(string acak panjang, ganti dari default)* |
   | `JWT_EXPIRATION` | `7d` |
   | `CORS_ORIGIN` | `https://simponi.domainkamu.ac.id` |
   | `NODE_ENV` | `production` |

4. **Kalau ada SSH/Terminal** (disarankan): buka terminal, jalankan perintah yang
   ditampilkan cPanel untuk masuk ke virtual environment app ini (contoh):
   ```bash
   source /home/cpaneluser/nodevenv/simponi/backend/18/bin/activate
   cd ~/simponi/backend
   npm install --include=dev
   npm run build
   ```
5. **Kalau TIDAK ada SSH**: build `dist/` di laptop kamu (`npm run build` di
   folder `backend`), lalu upload folder `dist/` hasil build + `node_modules/`
   (dari laptop, karena semua dependency sekarang pure-JavaScript, aman
   dipindah antar OS) + `package.json` ke `simponi/backend` di server.
6. Klik **Run NPM Install** di halaman Node.js App (kalau belum lewat terminal)
7. Klik **Restart**
8. Test: buka `https://api.domainkamu.ac.id/api/docs` — harus muncul Swagger UI

## 5. Isi data awal (seed)

Dari laptop kamu (bukan di server), jalankan:

```bash
cd backend
DB_TYPE=mysql DB_HOST=<host-server> DB_PORT=3306 DB_NAME=cpaneluser_simponi DB_USER=cpaneluser_simponi DB_PASSWORD=<password> npm run seed
```

> Kalau MySQL server cPanel tidak bisa diakses dari luar (biasa untuk shared
> hosting, hanya bisa dari `localhost` di server itu sendiri), jalankan
> perintah ini lewat SSH/Terminal cPanel, bukan dari laptop.

## 6. Setup Frontend (Node.js App)

1. cPanel → **Setup Node.js App** → **Create Application**
   - Node.js version: 18 atau lebih baru
   - Application mode: `Production`
   - Application root: `simponi/frontend`
   - Application URL: subdomain `simponi.domainkamu.ac.id`
   - Application startup file: `server.js`
2. Environment Variables:

   | Key | Value |
   |-----|-------|
   | `NEXT_PUBLIC_API_URL` | `https://api.domainkamu.ac.id/api` |
   | `NODE_ENV` | `production` |
   | `PORT` | *(biarkan default dari cPanel, jangan diisi manual)* |

3. Build (via SSH, sama seperti backend):
   ```bash
   source /home/cpaneluser/nodevenv/simponi/frontend/18/bin/activate
   cd ~/simponi/frontend
   npm install --include=dev
   npm run build
   ```
   Kalau tidak ada SSH: build `.next/` di laptop lalu upload `.next/`,
   `public/`, `server.js`, `node_modules/`, `package.json`, `next.config.ts`.
4. Klik **Restart**
5. Buka `https://simponi.domainkamu.ac.id` — harus muncul halaman utama

## 7. Checklist setelah deploy

- [ ] Login dengan akun seed (`admin@dteo.its.ac.id` / `admin123`) berhasil
- [ ] Halaman E-Showcase menampilkan project dari database
- [ ] Ganti semua password seed default sebelum dipakai publik
- [ ] Ganti `JWT_SECRET` dari nilai default
- [ ] Set `DB_SYNCHRONIZE=false` setelah tabel pertama kali terbentuk, supaya
      TypeORM tidak mengubah skema otomatis lagi (lebih aman untuk data yang
      sudah ada)

## Troubleshooting umum

| Gejala | Kemungkinan penyebab |
|--------|------------------------|
| App tidak start / 503 | Cek "Application startup file" sudah benar, cek log di halaman Node.js App |
| Error koneksi database | `DB_HOST`/`DB_USER`/`DB_PASSWORD` salah, atau user belum di-assign ke database |
| CORS error di browser | `CORS_ORIGIN` di backend belum sama persis dengan URL frontend (termasuk `https://`) |
| Frontend blank / fetch failed | `NEXT_PUBLIC_API_URL` salah atau backend belum jalan. Ingat: env var `NEXT_PUBLIC_*` di-*bake* saat build, jadi kalau diubah harus **build ulang**, bukan cuma restart |
| Tabel database kosong | `DB_SYNCHRONIZE` bukan `true`, atau seed belum dijalankan |

# PBJ • Pembelajaran Bisnis Jepang

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-10-F69220?logo=pnpm&logoColor=white)

Website pembelajaran bisnis Jepang (berbasis referensi PDF/gambar) dengan stack:

- Next.js App Router + TypeScript (FE/BE)
- Prisma + SQLite
- CRUD modul
- Halaman: Home, Login, Register, Forgot Password, Modules
- Interaksi suara (Text-to-Speech + Speech Recognition browser)
- Soal dengan pola: `※ klik untuk mengetahui jawaban!`

## Quick Start (pnpm)

1. Install dependency

```bash
pnpm install
```

2. Setup database + seed data

```bash
pnpm prisma:generate
pnpm prisma:migrate --name init
pnpm prisma:seed
```

3. Jalankan development server

```bash
pnpm dev
```

App berjalan di `http://localhost:3000`.

## Development Commands

Gunakan `pnpm` untuk semua perintah:

- `pnpm dev` → jalankan development server
- `pnpm lint` → jalankan ESLint
- `pnpm build` → build production
- `pnpm start` → jalankan build production
- `pnpm prisma:generate` → generate Prisma Client
- `pnpm prisma:migrate --name <nama_migrasi>` → buat & jalankan migration
- `pnpm prisma:seed` → seed data awal

## Akun Seed (Admin Demo)

- Email: `admin@pbj.local`
- Username: `admin`
- Password: `Admin123!`

## Struktur Fitur

- `/` → Halaman utama (hero + visual topik)
- `/login` → Login
- `/register` → Registrasi
- `/forgot-password` → Forgot Password (mode demo token)
- `/modules` → List modul + tombol tambah/edit/hapus
- `/modules/new` → Create modul
- `/modules/[id]` → Detail modul + latihan suara + soal/jawaban
- `/modules/[id]/edit` → Update modul

## Catatan

- Konten gambar saat ini masih menggunakan URL placeholder dan bisa diganti aset final dari PDF Anda.
- Fitur suara membutuhkan browser yang mendukung Web Speech API.

## Troubleshooting

### 1) `Unable to acquire lock ... .next/dev/lock`

Jika `pnpm dev` gagal karena lock file:

```powershell
Stop-Process -Id <PID> -Force
if (Test-Path .next\dev\lock) { Remove-Item .next\dev\lock -Force }
pnpm dev
```

`<PID>` bisa dilihat dari pesan error Next.js (contoh: `Port 3000 is in use by process 9552`).

### 2) Error Prisma datasource (`prisma://` / `prisma+postgres://`)

Jika muncul error datasource padahal project pakai SQLite (`file:./dev.db`):

```bash
pnpm prisma:generate
pnpm dev
```

Langkah ini biasanya memperbaiki Prisma Client yang tergenerate tidak sesuai environment lokal.

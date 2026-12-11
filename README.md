# Tanatoa Map

Aplikasi untuk menandai lokasi rumah di peta dan menulis catatan kunjungan pada setiap rumah.

## Fitur

- Peta interaktif (mapcn / MapLibre) dengan koordinat tengah, level zoom, dan skala yang sedang tampil.
- Tambah pin dengan tombol **Tambah rumah**, lalu klik peta. Setiap pin punya judul (tampil di atas titik) dan warna pilihan.
- Panel **pratinjau** saat pin diklik, dan **form edit** untuk mengubah judul, warna, dan catatan. Pin baru langsung membuka form.
- Editor catatan ala Notion (Tiptap): H1–H4, tebal, miring, garis bawah, coret, tautan, daftar, kutipan, kode, garis pemisah, undo/redo. Tersimpan otomatis.
- Tema gelap/terang, responsif, dengan bottom sheet di HP (geser ke atas = layar penuh, ke bawah = tutup).
- Login email dan password (Firebase Auth), data di Firestore dengan cache offline.

## Teknologi

Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, mapcn, Tiptap, Firebase (Auth + Firestore).

> Next.js di proyek ini punya perubahan dari versi yang umum dikenal. Baca `node_modules/next/dist/docs/` sebelum mengubah konvensi Next.js.

## Setup

1. Pasang dependensi:
   ```bash
   npm install
   ```
2. Buat proyek Firebase, tambahkan Web App, lalu aktifkan **Authentication → Email/Password** dan **Firestore Database**.
3. Salin `.env.local.example` ke `.env.local` dan isi nilainya dari pengaturan Web App:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   ```
4. Buat akunmu di **Authentication → Users**, lalu salin **User UID**-nya.
5. Ganti `GANTI_DENGAN_UID_KAMU` di `firestore.rules` dengan UID tersebut, lalu publish rules (tempel di tab **Rules** Firestore lalu **Publish**, atau `firebase deploy --only firestore:rules`).
6. Jalankan:
   ```bash
   npm run dev
   ```
   Buka <http://localhost:3000> dan login.

Tidak ada halaman daftar: akun dibuat manual di Firebase Console, dan rules hanya mengizinkan UID tersebut mengakses data.

## Struktur

| Path | Isi |
| --- | --- |
| `app/page.tsx`, `app/login/` | Halaman peta dan login |
| `app/manifest.ts`, `app/icon.png`, `app/apple-icon.png` | Manifest dan ikon |
| `components/map-view.tsx` | Peta, pin, dan bar atas |
| `components/house-panel.tsx` | Panel pratinjau/edit dan bottom sheet |
| `components/note-editor.tsx` | Editor Tiptap |
| `components/ui/` | Komponen shadcn dan `map.tsx` (mapcn, jangan diedit) |
| `lib/firebase.ts`, `lib/houses.ts` | Inisialisasi Firebase dan tipe data |
| `firestore.rules` | Aturan keamanan Firestore |

## Data

Koleksi `houses` berisi dokumen dengan field `title`, `lat`, `lng`, `color`, `content` (JSON Tiptap dalam bentuk string), `ownerUid`, `createdAt`, dan `updatedAt`.

## Skrip

- `npm run dev`: server pengembangan
- `npm run build` / `npm start`: build dan jalankan produksi (butuh `.env.local` terisi)
- `npm run lint`: eslint

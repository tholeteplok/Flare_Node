# FLARE Node — Implementation Framework
> Kerangka kerja penerapan desain v3.0 ke project yang ada  
> Berdasarkan audit `flare-node.zip` vs `FLARE_Node_v3_Final.pdf`  
> Dibuat: 3 Mei 2026 · Status: Siap Sprint 0

---

## Ringkasan Eksekutif

Project yang ada adalah **prototipe fungsional** (React + Vite + Firebase + Gemini AI) yang sudah memiliki tulang punggung yang tepat, tetapi masih jauh dari desain v3.0 yang final. Kode yang ada lebih banyak hidup di satu file monolitik (`App.tsx`, ~3.100 baris) dan belum memisahkan konsep-konsep kunci seperti Dual Mode (Guild Hall vs Eksplorasi Dunia), Kartu Petualang, atau sistem XP terpisah.

**Rekomendasi utama:** Lakukan refactor bertahap per sprint, jangan rewrite total.

---

## Gap Analysis — Ada vs Harus Ada

| Fitur / Konsep | Status di Codebase | Gap |
|---|---|---|
| Auth Google + onboarding | ✅ Ada | Belum ada pemilihan Mascot & role saat onboarding |
| Guild Hall (quest dari teacher) | ✅ Sebagian | Quest tidak terikat Classroom/Guild, invite code belum ada |
| Forge Quest (manual) | ✅ Sebagian | Belum ada 4 tipe soal (MC, TF, SA, Essay) |
| Forge Quest (AI Assist) | ✅ Ada (Gemini) | Toggle Gamifikasi RPG belum terpisah |
| Grading Queue | ✅ Sebagian | Copy-to-AI, status flow (submitted→graded) ada tapi kasar |
| The Hive (chat) | ✅ Ada | Hanya kategori Global; belum ada Kelompok & SOS flow |
| Eksplorasi Dunia | ❌ Tidak ada | Belum ada sama sekali |
| Kartu Petualang | ❌ Tidak ada | Hanya ada `avatar` tab rudimenter |
| Dual XP (Guild XP + Eksplorasi XP) | ❌ Tidak ada | Hanya satu `currentPoints` |
| Sistem Peringkat (7 threshold) | ⚠️ Sebagian | `RANKS` ada tapi threshold belum sesuai spec |
| Mascot + Evolusi | ⚠️ Sebagian | Evolusi ada tapi tidak terikat XP tertinggi dual-mode |
| Api Petualangan (Streak) | ⚠️ Sebagian | `streakCount` ada, Streak Shield belum ada |
| Gold Coins + Vault | ⚠️ Sebagian | Logika pembelian ada tapi tidak terhubung dual-mode |
| Aula Legendaris (Leaderboard) | ⚠️ Sebagian | Ada tapi tanpa filter Aliran/Peringkat/Kelas |
| Rate Limiting Guild Master baru | ❌ Tidak ada | Belum ada pembatasan 7 hari |
| Sistem Anti-Cheat (3 layer) | ⚠️ Sebagian | Firestore rules ada, soft limit XP belum |
| Invite Code Guild | ❌ Tidak ada | Classroom join ada tapi bukan sistem kode Guild |
| World Quest (soal di Eksplorasi) | ❌ Tidak ada | — |
| Soft Limit Harian Eksplorasi | ❌ Tidak ada | — |

---

## Arsitektur Target

### Struktur Folder yang Direkomendasikan

```
src/
├── app/
│   ├── App.tsx                    # Hanya routing & provider, bukan logika
│   ├── routes.ts                  # Definisi semua tab/view ID
│   └── providers/
│       ├── AuthProvider.tsx
│       └── ToastProvider.tsx
│
├── features/
│   ├── auth/
│   │   ├── OnboardingFlow.tsx     # Pilih Mascot + role saat pertama login
│   │   └── hooks/useAuth.ts
│   │
│   ├── guild-hall/               # MODE GUILD
│   │   ├── GuildHallHome.tsx     # Dashboard siswa dalam Guild
│   │   ├── QuestList.tsx
│   │   ├── QuestDetailModal.tsx
│   │   ├── QuestWorkspace.tsx    # Pengerjaan soal (4 tipe)
│   │   ├── GuildMasterDashboard.tsx
│   │   └── hooks/
│   │       ├── useGuildQuests.ts
│   │       ├── useGuildXP.ts
│   │       └── useSubmissions.ts
│   │
│   ├── forge/                    # FORGE QUEST
│   │   ├── ForgeHome.tsx         # Pilih jalur Manual vs AI Assist
│   │   ├── ManualForge/
│   │   │   ├── ManualForgeEditor.tsx
│   │   │   └── QuestionTypes/
│   │   │       ├── MCQuestion.tsx
│   │   │       ├── TFQuestion.tsx
│   │   │       ├── SAQuestion.tsx
│   │   │       └── EssayQuestion.tsx
│   │   ├── AIAssistForge/
│   │   │   ├── AIForgeEditor.tsx
│   │   │   └── GamificationToggle.tsx
│   │   └── hooks/useForge.ts
│   │
│   ├── grading/                  # GRADING QUEUE
│   │   ├── GradingQueue.tsx
│   │   ├── GradingCard.tsx
│   │   ├── CopyToAIButton.tsx
│   │   └── hooks/useGrading.ts
│   │
│   ├── hive/                     # THE HIVE
│   │   ├── HiveHome.tsx
│   │   ├── HiveGroupChat.tsx     # MVP: Kategori Kelompok
│   │   ├── SOSFlow.tsx
│   │   └── hooks/useHive.ts
│   │
│   ├── exploration/              # EKSPLORASI DUNIA [BARU]
│   │   ├── WorldMap.tsx          # Pilih Aliran (Mapel)
│   │   ├── RegionView.tsx        # Pilih Wilayah
│   │   ├── DungeonView.tsx       # Pilih Dungeon
│   │   ├── WorldQuest.tsx        # Kerjakan soal World Quest
│   │   ├── ExplorationXP.tsx     # XP Eksplorasi terpisah
│   │   └── hooks/
│   │       ├── useExploration.ts
│   │       └── useExplorationXP.ts
│   │
│   ├── adventurer-card/          # KARTU PETUALANG [BARU]
│   │   ├── AdventurerCard.tsx
│   │   ├── DualXPDisplay.tsx     # Guild XP + Eksplorasi XP sejajar
│   │   ├── VisibilitySettings.tsx
│   │   └── hooks/useAdventurerCard.ts
│   │
│   ├── leaderboard/              # AULA LEGENDARIS
│   │   ├── LeaderboardHome.tsx
│   │   ├── Podium.tsx            # Top 3
│   │   ├── LeaderboardFilters.tsx # Filter Aliran/Peringkat/Kelas
│   │   └── hooks/useLeaderboard.ts
│   │
│   └── gamification/            # SISTEM GAMIFIKASI SHARED
│       ├── MascotDisplay.tsx
│       ├── XPProgressBar.tsx
│       ├── StreakIndicator.tsx
│       ├── StreakShield.tsx      # [BARU]
│       ├── GoldCoins.tsx
│       └── constants/
│           ├── ranks.ts          # 7 threshold peringkat dari spec
│           ├── mascots.ts
│           └── xpFormula.ts
│
├── hooks/                        # Hooks yang sudah ada (refactor)
│   ├── useUserStats.ts
│   ├── useQuests.ts
│   ├── useSubmissions.ts
│   ├── useSosSignals.ts
│   └── useHiveChat.ts
│
├── lib/
│   ├── firebase.ts
│   ├── utils.ts
│   └── antiCheat.ts             # [BARU] Soft limit & validasi XP
│
└── components/                   # UI primitif yang dipakai ulang
    ├── Button.tsx
    ├── Modal.tsx
    ├── Toast.tsx
    └── Badge.tsx
```

---

## Struktur Firestore Target

Berdasarkan `firebase-blueprint.json` yang ada + gap dari desain v3.0:

```
firestore/
│
├── users/{userId}
│   ├── displayName, photoURL, email
│   ├── role: 'student' | 'guide'
│   ├── mascotType, mascotColor        ← dipilih saat onboarding
│   ├── language: 'id' | 'en'
│   └── hasCompletedOnboarding: bool
│
├── userStats/{userId}
│   ├── guildXP: number               ← BARU: pisah dari currentPoints
│   ├── explorationXP: number         ← BARU
│   ├── currentPoints: number         ← tetap untuk kompatibilitas (= max(guildXP, explorationXP))
│   ├── guildRank: string
│   ├── explorationRank: string
│   ├── goldCoins: number
│   ├── streakCount: number
│   ├── streakShields: number         ← BARU (max 1, refill tiap minggu)
│   ├── lastLoginDate: timestamp
│   ├── evolutionStage: string
│   └── totalQuestsDone: number
│
├── guilds/{guildId}                  ← BARU (sekarang bernama 'classrooms')
│   ├── name: string
│   ├── subject: string
│   ├── inviteCode: string            ← BARU: 6-char unique code
│   ├── masterId: string              ← userId Guild Master
│   ├── memberIds: string[]
│   ├── createdAt: timestamp
│   └── isActive: bool
│
├── quests/{questId}                  ← ada, perlu perubahan
│   ├── guildId: string               ← BARU: terikat ke Guild
│   ├── title, description, subject
│   ├── type: 'guild' | 'world'       ← BARU: bedakan Guild vs World Quest
│   ├── difficulty: 'E' | 'D' | 'C' | 'B' | 'A' | 'S'
│   ├── xpReward: number              ← otomatis dari difficulty, bukan input bebas
│   ├── coinsReward: number
│   ├── deadline: timestamp
│   ├── isGameified: bool             ← BARU: toggle gamifikasi RPG
│   └── objectives: Objective[]       ← perlu extend ke 4 tipe
│       └── { type: 'MC'|'TF'|'SA'|'Essay', question, options?, answer?, rubric? }
│
├── quests/{questId}/submissions/{userId}
│   ├── status: 'in-progress' | 'submitted' | 'graded'
│   ├── answers: Record<number, any>
│   ├── score: number
│   ├── xpEarned: number
│   ├── feedback: string
│   ├── submittedAt, gradedAt: timestamp
│   └── gradedBy: string             ← userId Guild Master
│
├── worldContent/{aliran}             ← BARU: konten Eksplorasi Dunia
│   └── regions/{regionId}
│       └── dungeons/{dungeonId}
│           └── quests/{questId}
│               └── (sama dengan struktur quest biasa, type='world')
│
├── explorationSubmissions/{userId}/{questId}  ← BARU: terpisah dari guild submissions
│   ├── score: number
│   ├── xpEarned: number
│   └── completedAt: timestamp
│
├── guildsRateLimits/{userId}         ← BARU: rate limiting Guild Master baru
│   ├── registeredAt: timestamp
│   ├── guildsCreated: number
│   └── questsCreatedToday: number
│
└── squads/global/hive/{messageId}    ← ada, tetap sama
```

---

## Sprint Plan — 14 Minggu ke Beta

### Sprint 0 (Minggu 1–2) — Fondasi & Refactor
**Tujuan:** Bersihkan hutang teknis sebelum fitur baru.

- [ ] Ekstrak semua konstanta dari `App.tsx` ke `src/features/gamification/constants/`
- [ ] Pisahkan LOCALES ke `src/lib/locales.ts`
- [ ] Refactor `App.tsx` menjadi router murni (target < 200 baris)
- [ ] Pindahkan semua komponen inline ke file terpisah sesuai struktur folder target
- [ ] Ganti nama field Firestore `currentPoints` menjadi mendukung dual XP tanpa breaking change
- [ ] Setup `eslint` + `prettier` + `tsconfig strict`
- [ ] Hapus `MOCK_QUESTS` — ganti dengan seed script Firestore

**Catatan:** Network di sandbox ini disabled — semua test Firebase harus dilakukan di environment lokal.

---

### Sprint 1 (Minggu 3–4) — Auth, Onboarding & Guild System
**Tujuan:** Selesaikan alur masuk pengguna baru dan sistem Guild yang benar.

#### Onboarding Flow
- [ ] Setelah Google Sign-In, cek `hasCompletedOnboarding`
- [ ] Jika belum: tampilkan layar pemilihan Mascot (pilih dari daftar karakter + warna)
- [ ] Simpan pilihan ke `users/{userId}`
- [ ] Set `role: 'student'` secara default (tidak bisa diubah user sendiri)

#### Guild & Invite Code
- [ ] Buat collection `guilds` (bukan `classrooms`)
- [ ] Saat Guild Master buat Guild baru: generate `inviteCode` 6 karakter unik (A-Z0-9)
- [ ] UI: tombol "Salin Kode" + tampilkan kode besar di Teacher Dashboard
- [ ] UI Siswa: input kode untuk bergabung Guild
- [ ] Validasi: kode case-insensitive, tampilkan nama Guild sebelum konfirmasi join

#### Rate Limiting Guild Master Baru
- [ ] Saat Guild Master pertama kali membuat Guild: catat `registeredAt` di `guildsRateLimits/{userId}`
- [ ] Selama 7 hari pertama: cek batas (1 Guild aktif, 3 quest/hari) sebelum izinkan aksi
- [ ] Tampilkan info batas tersisa di UI Guild Master (bukan error diam-diam)

---

### Sprint 2 (Minggu 5–6) — Forge Quest & 4 Tipe Soal
**Tujuan:** Forge Quest yang benar sesuai spec.

#### Jalur Manual
- [ ] UI pemilihan tipe soal: MC / TF / SA / Essay
- [ ] Komponen `MCQuestion`: pertanyaan + 4 opsi + tandai jawaban benar
- [ ] Komponen `TFQuestion`: pernyataan + toggle Benar/Salah
- [ ] Komponen `SAQuestion`: pertanyaan + kunci jawaban referensi
- [ ] Komponen `EssayQuestion`: pertanyaan + textarea rubrik penilaian
- [ ] Quest bisa berisi campuran tipe soal

#### XP Terikat Difficulty
- [ ] Hapus input XP bebas dari Forge
- [ ] Implementasi tabel XP otomatis:

| Difficulty | XP Reward | Gold Reward |
|---|---|---|
| E (Easy) | 50 | 10 |
| D | 100 | 20 |
| C | 200 | 35 |
| B | 350 | 55 |
| A | 500 | 80 |
| S (Legendary) | 750 | 120 |

#### Toggle Gamifikasi RPG
- [ ] Setiap soal punya toggle "Gamifikasi dengan AI"
- [ ] Saat aktif: kirim teks soal ke Gemini, minta transformasi ke gaya RPG
- [ ] Preview sebelum/sesudah di samping soal
- [ ] Simpan `isGameified: true` dan kedua versi teks (original + RPG)

#### Jalur AI Assist
- [ ] Refactor `useQuests.ts`: pisahkan logika AI dari logika quest biasa
- [ ] Input: teks materi / upload gambar (sudah ada) → generate soal lengkap
- [ ] Output: daftar soal dengan tipe terdeteksi otomatis
- [ ] Guild Master bisa edit hasil AI sebelum publish

---

### Sprint 3 (Minggu 7–8) — Quest Workspace & Grading Queue
**Tujuan:** Pengerjaan soal yang benar + alur grading yang lengkap.

#### Quest Workspace (4 Tipe)
- [ ] MC: tampilkan pilihan ganda, highlight jawaban dipilih, tidak bisa ubah setelah submit
- [ ] TF: tampilkan dua tombol Benar/Salah yang besar
- [ ] SA: textarea untuk jawaban teks pendek
- [ ] Essay: textarea panjang + optional upload gambar jawaban
- [ ] Auto-grading untuk MC dan TF (langsung tahu benar/salah)
- [ ] SA dan Essay masuk `status: 'submitted'` → menunggu Grading Queue

#### Grading Queue
- [ ] Dashboard Guild Master: tab "Antrian Grading" dengan badge counter
- [ ] Urutan: submission terlama tampil duluan
- [ ] Per submission: tampilkan pertanyaan, rubrik referensi, jawaban siswa
- [ ] Input skor (0–100) + textarea feedback wajib diisi
- [ ] Tombol "Salin ke AI Eksternal": format clipboard (lihat spec)
- [ ] Format clipboard:

```
=== FLARE NODE — GRADING ASSIST ===
Quest: [Judul Quest]
Mata Pelajaran: [Mapel]
Difficulty: [Level]
---
[Nomor]. [Tipe Soal]
Pertanyaan: [...]
Rubrik: [...]
Jawaban Siswa: [...]
---
Berikan skor 0-100 dan feedback singkat.
```

- [ ] Setelah grading: update `status: 'graded'`, tulis XP ke `userStats/{userId}`
- [ ] Notifikasi siswa: toast saat mereka buka app (cek submission terbaru)

---

### Sprint 4 (Minggu 9–10) — Dual XP, Mascot & Gamifikasi
**Tujuan:** Sistem gamifikasi sesuai spec v3.0.

#### Dual XP System
- [ ] Tambah field `guildXP` dan `explorationXP` ke `userStats`
- [ ] `currentPoints` = `Math.max(guildXP, explorationXP)` (untuk evolusi mascot)
- [ ] Di Guild Hall: tampilkan hanya `guildXP`
- [ ] Di Eksplorasi: tampilkan hanya `explorationXP`
- [ ] Di Kartu Petualang: tampilkan keduanya sejajar

#### Threshold Peringkat (sesuai spec)
```typescript
// src/features/gamification/constants/ranks.ts
export const RANKS = [
  { id: 'novice',    label: 'Novice Adventurer',   minXP: 0     },
  { id: 'apprentice',label: 'Apprentice',           minXP: 500   },
  { id: 'journeyman',label: 'Journeyman',           minXP: 1500  },
  { id: 'adept',     label: 'Adept',                minXP: 3000  },
  { id: 'expert',    label: 'Expert',               minXP: 5500  },
  { id: 'master',    label: 'Master',               minXP: 8500  },
  { id: 'legend',    label: 'Flare Legend',         minXP: 13000 },
] as const;
```
> ⚠️ **Catatan:** Threshold di atas adalah usulan berdasarkan kurva progresif. Sesuaikan dengan playtest.

#### Api Petualangan (Streak) + Shield
- [ ] Saat login: bandingkan `lastLoginDate` dengan hari ini
- [ ] Jika selisih 1 hari: streak +1
- [ ] Jika selisih > 1 hari: cek `streakShields > 0`
  - Jika ada shield: kurangi shield 1, streak tetap
  - Jika tidak ada: reset streak ke 0
- [ ] Setiap Senin 00:00 WIB: set `streakShields = 1` (via Cloud Function atau logic saat login)
- [ ] UI: tampilkan api 🔥 + angka streak + ikon 🛡️ jika ada shield

#### Mascot Evolusi
- [ ] Evolusi berdasarkan `currentPoints` (= max dari dual XP)
- [ ] Animasi evolusi: sudah ada, pastikan trigger dari kedua sumber XP

---

### Sprint 5 (Minggu 11–12) — Eksplorasi Dunia & Kartu Petualang
**Tujuan:** Dua fitur besar yang belum ada sama sekali.

#### Eksplorasi Dunia
- [ ] Layar WorldMap: pilih Aliran (Matematika / IPA / IPS / Bahasa / dll.)
- [ ] Layar RegionView: pilih Wilayah dalam Aliran
- [ ] Layar DungeonView: pilih Dungeon (topik spesifik)
- [ ] Layar WorldQuest: sama seperti Quest Workspace
- [ ] Auto-grading untuk MC/TF; SA/Essay tidak masuk Grading Queue (grading otomatis atau skip untuk MVP)

> **Rekomendasi untuk MVP Eksplorasi:** Fokus hanya pada soal MC dan TF dulu di World Quest. SA/Essay bisa ditambahkan post-MVP.

#### Soft Limit Harian Eksplorasi
- [ ] Simpan `explorationQuestsToday: number` + `explorationDate: string` di `userStats`
- [ ] Quest 1–3: XP penuh
- [ ] Quest ke-4+: XP 50%
- [ ] **Wajib** tampilkan warning SEBELUM quest ke-4 dimulai:
  > "Quest hari ini: 3/3 XP penuh. Quest berikutnya memberikan 50% XP."
- [ ] Reset `explorationQuestsToday` ke 0 setiap hari baru (cek saat login/mulai quest)

#### Konten World Quest — Seed Data MVP
```
Target minimal per Aliran:
- Matematika: 3 Wilayah × 2 Dungeon × 5 Quest = 30 soal
- IPA: 3 Wilayah × 2 Dungeon × 5 Quest = 30 soal
- Bahasa Indonesia: 2 Wilayah × 2 Dungeon × 5 Quest = 20 soal
Total MVP: ~80 soal World Quest
```

#### Kartu Petualang
- [ ] Komponen `AdventurerCard.tsx`: kartu profil publik/privat
- [ ] Elemen yang ditampilkan:
  - Foto profil + nama + Mascot (animasi)
  - Guild XP bar + Eksplorasi XP bar (sejajar)
  - Peringkat Guild + Peringkat Eksplorasi
  - Streak + badge pencapaian
  - Total quest selesai
- [ ] Pengaturan visibilitas: toggle per elemen (publik/privat)
- [ ] Bisa diklik dari Leaderboard → lihat Kartu Petualang pengguna lain

---

### Sprint 6 (Minggu 13–14) — Polish, Anti-Cheat & Beta
**Tujuan:** Stabilisasi sebelum beta launch.

#### Anti-Cheat Layer
- [ ] **Layer 1 — Firestore Rules:** Sudah ada (`firestore.rules`), audit ulang untuk kasus dual XP
- [ ] **Layer 2 — XP Terikat Difficulty:** Pastikan server-side tidak bisa override XP lebih dari tabel difficulty
- [ ] **Layer 3 — Soft Limit Eksplorasi:** Validasi di Firestore Rules bahwa XP yang ditulis tidak melebihi batas hari ini

#### Aula Legendaris — Lengkapi
- [ ] Hero section podium Top 3 (sudah ada sebagian)
- [ ] Filter: per Aliran (mapel), per Peringkat, per Kelas/Guild
- [ ] Posisi user sendiri selalu tampil meski tidak masuk top 10
- [ ] Klik nama siswa → buka Kartu Petualang mereka
- [ ] Hadiah Mingguan: implementasi sistem reward (minimal: tampilan + notifikasi)

#### The Hive — Lengkapi untuk MVP
- [ ] Kategori Kelompok: chat hanya anggota Guild yang sama
- [ ] SOS Flow:
  1. Siswa klik "SOS" saat mengerjakan quest
  2. Pesan otomatis terkirim ke The Hive Kelompok
  3. Guild Master mendapat notifikasi (badge)
  4. Guild Master bisa balas langsung di Hive

#### QA & Testing
- [ ] Tes alur lengkap: Siswa baru → onboarding → join Guild → kerjakan quest → lihat XP
- [ ] Tes alur Guild Master: daftar → buat Guild → forge quest → grading
- [ ] Tes edge cases: streak shield, soft limit Eksplorasi, rate limit GM baru
- [ ] Tes Firestore Rules dengan Firebase Emulator

---

## Usulan & Tambahan dari Audit

### 1. Tambahan yang Direkomendasikan

#### 1a. Notification System (Sederhana)
Tidak ada sistem notifikasi di spec maupun codebase. Usulan minimal:
- Badge counter di bottom nav untuk tab yang punya update (Grading, Hive)
- Toast saat siswa buka app dan ada quest baru atau nilai masuk
- Implementasi via Firestore `onSnapshot` yang sudah dipakai — tambahkan koleksi `notifications/{userId}`

#### 1b. Offline Support
App saat ini tidak ada handling offline. Karena target pengguna SMP Indonesia, koneksi bisa tidak stabil:
- Aktifkan Firestore offline persistence: `enableIndexedDbPersistence(db)`
- Tampilkan banner "Offline Mode" saat tidak ada koneksi
- Queue jawaban quest saat offline, sync saat online kembali

#### 1c. PWA (Progressive Web App)
Tambahkan manifest dan service worker agar siswa bisa install ke home screen:
```json
// vite.config.ts — tambahkan vite-plugin-pwa
plugins: [react(), VitePWA({ registerType: 'autoUpdate' })]
```

#### 1d. Dark Mode
Belum ada di spec tapi umum di kalangan target usia. Implementasi sederhana via Tailwind `dark:` class dan `localStorage`.

### 2. Potensi Masalah Teknis yang Perlu Diperhatikan

#### 2a. Gemini API Key Exposure
`.env.example` menunjukkan `GEMINI_API_KEY` dipakai di frontend. **Ini berbahaya** — API key akan terbaca di browser.  
**Solusi:** Buat proxy endpoint sederhana di backend (Express sudah ada di `package.json`):
```typescript
// server/gemini-proxy.ts
app.post('/api/ai/gamify', async (req, res) => {
  // Panggil Gemini dari server dengan API key dari env
})
```

#### 2b. `App.tsx` Monolitik
File 3.100 baris adalah risiko maintainability. Sprint 0 harus prioritas tinggi.

#### 2c. `MOCK_QUESTS` di Production
Quest mock masih tercampur dengan quest nyata dari Firestore. Hapus setelah Sprint 1 selesai.

#### 2d. Nama Collection Tidak Konsisten
- Di code: `classrooms`, `squads/global/hive`
- Di spec: `guilds`, `The Hive` (Kelompok)
- **Rekomendasi:** Migrasi ke nama sesuai spec saat Sprint 1 (sebelum ada banyak data real)

### 3. Keputusan Teknis yang Perlu Dikonfirmasi

| Pertanyaan | Opsi A | Opsi B | Rekomendasi |
|---|---|---|---|
| Bagaimana Streak Shield direfill? | Cloud Function tiap Senin | Logic saat login | Cloud Function (lebih andal) |
| SA/Essay di World Quest MVP? | Skip (MC/TF only) | Tetap ada, auto-grade via AI | Skip dulu — kurangi kompleksitas |
| Berapa max anggota per Guild? | 30 | 50 | 30 (sesuai konteks kelas) |
| Bahasa default onboarding? | Indonesia | Ikut browser | Indonesia |
| World Quest grading SA/Essay? | Guild Master | AI auto-grade | AI auto-grade (tidak ada GM di Eksplorasi) |

---

## Checklist Sebelum Sprint 0 Dimulai

- [ ] Konfirmasi threshold XP 7 peringkat (tabel di Sprint 4)
- [ ] Tentukan daftar Aliran & Wilayah untuk Eksplorasi Dunia MVP
- [ ] Setup Firebase project dengan Firestore, Auth, dan Rules yang sudah ada
- [ ] Pindahkan `GEMINI_API_KEY` ke backend proxy
- [ ] Buat dokumen seed data untuk World Quest (~80 soal)
- [ ] Tentukan nama resmi semua collection Firestore (guild vs classroom, dll.)

---

*Dokumen ini hidup — update sesuai keputusan di setiap sprint review.*

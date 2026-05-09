# FLARE Node — Implementation Progress

> Tracking progress of the implementation framework
> Based on: `.framework/FLARE_NODE_IMPLEMENTATION_FRAMEWORK.md`

---

## Sprint 0 (Minggu 1–2) — Fondasi & Refactor

**Status: � COMPLETED**

### Ekstraksi Konstanta ✅
- [x] `src/features/gamification/constants/ranks.ts` - 7 threshold peringkat
- [x] `src/features/gamification/constants/evolution.ts` - 5 tahap evolusi mascot
- [x] `src/features/gamification/constants/mascots.ts` - 4 karakter + 5 warna aura
- [x] `src/features/gamification/constants/vault.ts` - Item vault
- [x] `src/features/gamification/constants/xpFormula.ts` - Tabel XP berdasarkan difficulty
- [x] `src/features/gamification/constants/sfx.ts` - Sound effects

### Pisahkan LOCALES ✅
- [x] `src/lib/locales.ts` - Semua string terjemahan (EN/ID)

### Refactor Utilitas ✅
- [x] `src/lib/utils.ts` - Fungsi `cn()` untuk classnames
- [x] `src/lib/errors.ts` - Error handling Firestore
- [x] `src/lib/firebase.ts` - Firebase initialization (centralized)
- [x] `src/lib/mockQuests.ts` - Mock quests (to be removed later)
- [x] `src/lib/antiCheat.ts` - Anti-cheat layer (XP validation, rate limits)

### Ekstraksi Komponen UI ✅
- [x] `src/components/ui/MascotDisplay.tsx`
- [x] `src/components/ui/XPProgressBar.tsx`
- [x] `src/components/ui/QuestCountdown.tsx`
- [x] `src/components/ui/EvolutionCelebration.tsx`
- [x] `src/components/ui/OnboardingTutorial.tsx`

### Ekstraksi Komponen Quest ✅
- [x] `src/features/quest-workspace/QuestDetailModal.tsx`
- [x] `src/features/quest-workspace/QuestWorkspace.tsx`

### Perbarui Hooks ✅
- [x] `src/hooks/useUserStats.ts` - Import dari modul baru
- [x] `src/hooks/useQuests.ts` - Import dari modul baru
- [x] `src/hooks/useSubmissions.ts` - Import dari modul baru
- [x] `src/hooks/useSosSignals.ts` - Import dari modul baru
- [x] `src/hooks/useHiveChat.ts` - Import dari modul baru

### Definisi Tipe ✅
- [x] `src/app/types.ts` - UserStats, Quest, Submission, HiveMessage, dll.
- [x] `src/app/routes.ts` - Definisi route untuk student & teacher

### Fitur Baru (Prepared) ✅
- [x] `src/features/auth/hooks/useAuth.ts` - Auth hook untuk Sprint 1
- [x] `src/features/guild-hall/hooks/useGuilds.ts` - Guild management dengan invite code
- [x] `src/features/guild-hall/hooks/useGuildQuests.ts` - Guild quests hook
- [x] `src/features/guild-hall/hooks/useGuildXP.ts` - Guild XP hook untuk dual XP
- [x] `src/features/exploration/hooks/useExploration.ts` - World exploration hook
- [x] `src/features/exploration/hooks/useExplorationXP.ts` - Exploration XP hook

### Belum Selesai ⏳
- [ ] Refactor `App.tsx` menjadi router murni (< 200 baris)
- [x] Setup `eslint` + `prettier` + `tsconfig strict`
- [ ] Hapus `MOCK_QUESTS` — ganti dengan seed script Firestore

---

## Sprint 1 (Minggu 3–4) — Auth, Onboarding & Guild System

**Status: ⚪ NOT STARTED**

### Onboarding Flow
- [ ] Setelah Google Sign-In, cek `hasCompletedOnboarding`
- [ ] Layar pemilihan Mascot (pilih dari daftar karakter + warna)
- [ ] Simpan pilihan ke `users/{userId}`
- [ ] Set `role: 'student'` secara default

### Guild & Invite Code
- [ ] Buat collection `guilds` (bukan `classrooms`)
- [ ] Generate `inviteCode` 6 karakter unik
- [ ] UI: tombol "Salin Kode"
- [ ] UI Siswa: input kode untuk bergabung Guild

### Rate Limiting Guild Master
- [ ] Implementasi `guildsRateLimits/{userId}`
- [ ] Batas 7 hari pertama untuk GM baru

---

## Sprint 2 (Minggu 5–6) — Forge Quest & 4 Tipe Soal

**Status: ⚪ NOT STARTED**

### Jalur Manual
- [ ] 4 tipe soal: MC, TF, SA, Essay
- [ ] Komponen untuk setiap tipe soal

### XP Terikat Difficulty
- [ ] Hapus input XP bebas
- [ ] Implementasi tabel XP otomatis

### Toggle Gamifikasi RPG
- [ ] Toggle per soal
- [ ] Integrasi Gemini untuk transformasi RPG

---

## Sprint 3 (Minggu 7–8) — Quest Workspace & Grading Queue

**Status: ⚪ NOT STARTED**

### Quest Workspace
- [ ] UI untuk 4 tipe soal
- [ ] Auto-grading untuk MC dan TF

### Grading Queue
- [ ] Dashboard Guild Master
- [ ] Format clipboard untuk AI eksternal

---

## Sprint 4 (Minggu 9–10) — Dual XP, Mascot & Gamifikasi

**Status: ⚪ NOT STARTED**

### Dual XP System
- [ ] Field `guildXP` dan `explorationXP`
- [ ] `currentPoints` = max(guildXP, explorationXP)

### Api Petualangan (Streak) + Shield
- [ ] Streak calculation
- [ ] Streak Shield refill

---

## Sprint 5 (Minggu 11–12) — Eksplorasi Dunia & Kartu Petualang

**Status: ⚪ NOT STARTED**

### Eksplorasi Dunia
- [ ] WorldMap, RegionView, DungeonView
- [ ] WorldQuest

### Kartu Petualang
- [ ] Komponen kartu profil
- [ ] Dual XP display

---

## Sprint 6 (Minggu 13–14) — Polish, Anti-Cheat & Beta

**Status: ⚪ NOT STARTED**

### Anti-Cheat Layer
- [ ] Audit Firestore Rules
- [ ] XP validation
- [ ] Soft limit Eksplorasi

### Aula Legendaris
- [ ] Filter Aliran/Peringkat/Kelas
- [ ] Podium Top 3

### The Hive
- [ ] Kategori Kelompok
- [ ] SOS Flow

---

*Last updated: Sprint 0 - Fondasi & Refactor*

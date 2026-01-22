# SCRAPER ADMIN – Product Requirements Document (PRD)  
**Versi 2.1 – FINAL, PRODUCTION READY & SESUAI REALITA KODE**  
**Tanggal:** 26 November 2025  
**Status:** APPROVED & WAJIB DIPATUHI

## 1. Core Principles (NON-NEGOTIABLE – HARUS DIPATUHI 100%)

1. Tidak boleh ada auto-start scraping saat halaman dibuka  
   → User HARUS klik tombol "Start Scraping" atau "Resume" secara eksplisit

2. Scraping 100% client-side only (di browser)

3. Scraping otomatis pause saat tab tidak aktif (Page Visibility API + beforeunload)

4. Database = single source of truth (progress, session, logs)

5. Setiap device wajib log ke tabel `scraping_logs` → panggil `logDeviceScraped()` / `logDeviceScrapingFailed()`

6. Tidak ada toggle "Background Mode" atau "Save to Database" → selalu false & selalu true → HAPUS TOTAL dari UI & kode

7. Delay antar device: 5–8 detik + random jitter (anti-block)

8. Vercel 100% compatible → tidak boleh ada background job, setInterval global, atau long-running process

## 2. User Flow yang BENAR (WAJIB seperti ini)

1. User buka `/admin/scraper`
2. Sistem otomatis hitung range (lastScrapedId + 1 → latest dari PhoneDB)
3. Tampilkan tombol besar: "Start Scraping" (atau "Resume" kalau ada session paused)
4. User klik tombol → baru mulai scraping
5. Kalau user tutup tab / minimize → scraping otomatis pause
6. Kalau buka lagi → bisa resume dari device terakhir

## 3. Tombol yang HARUS Muncul (dan kapan)

| Kondisi                          | Tombol Utama yang Muncul           | Keterangan |
|----------------------------------|------------------------------------|----------|
| Belum pernah scrape / selesai    | Start Scraping (hijau besar)     | Mulai baru |
| Ada session paused (resumable)   | Resume Scraping (kuning besar) + Start New (kecil) | Prioritas resume |
| Sedang scraping                  | Pause Scraping (merah besar)     | Ganti jadi "Pause" bukan "Stop" |
| Sedang pause                     | Resume Scraping (hijau besar)    | Lanjutkan |

## 4. Yang HARUS DIHAPUS dari kode saat ini

- [ ] Hapus useEffect auto-start (baris yang ada `AUTO-STARTING SCRAPING`)
- [ ] Hapus semua toggle "Background Mode"
- [ ] Hapus semua toggle "Save to Database"
- [ ] Ganti teks "Stop Scraping" → "Pause Scraping"
- [ ] Ganti logika stop → jadi pause (progress tetap tersimpan, bisa resume)

## 5. Yang HARUS DITAMBAH

- [ ] Manual range override (input Start ID & End ID)
- [ ] Session lock: hanya 1 tab yang boleh scrape (simpan sessionId + tabId di localStorage + DB)
- [ ] Delay 5–8 detik + random jitter
- [ ] ETA berdasarkan moving average 20 device terakhir
- [ ] Toast jelas: "Scraping paused (tab not active)", "Scraping resumed"

## 6. API Endpoints yang Dipakai (semua serverless)

| Endpoint                     | Fungsi |
|------------------------------|------|
| GET  /api/scraper/status     | Polling tiap 6 detik |
| POST /api/scraper/start      | Buat session baru |
| POST /api/scraper/pause      | Pause session |
| POST /api/scraper/resume     | Resume dari checkpoint |
| GET  /api/scraper/latest     | Ambil latest device ID (cache 15 menit) |
| GET  /api/devices?limit=1... | Ambil last scraped ID |

## 7. Final Checklist (sebelum bilang "selesai")

- [ ] Tidak ada auto-start saat buka halaman
- [ ] User harus klik tombol untuk mulai
- [ ] Ada tombol "Pause" dan "Resume"
- [ ] Auto-pause saat tab hidden/close
- [ ] Delay minimal 5 detik
- [ ] Semua device masuk DB + log
- [ ] Bisa manual range
- [ ] Tidak ada toggle background/saveToDB

Kalau semua ini sudah dilakukan → sistem kamu akan jadi **benar-benar production ready, user-friendly, dan tidak bikin orang bingung**.
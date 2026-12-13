# PROGRESS — AOL SMQA (Boonese Gaming)

Status: ✅ selesai · 🔄 sedang dikerjakan · ⬜ belum

## Bobot Nilai
| Task | Bobot |
|---|---|
| Task 1 – Jest Unit Testing | 35 |
| Task 2 – k6 Load Testing | 30 |
| Task 3 – Prometheus Metric | 20 |
| Task 4 – Grafana Dashboard | 15 |

---

## Task 0 – Setup
- ✅ Cek versi software (semua major version cocok)
  - Node 22.23.3 · NestJS core 11.1.28 · k6 2.3.0 · Prometheus 3.14.0 · Grafana 13.2.2
- ✅ `npm install` di project soal
- ✅ App jalan di http://localhost:3030
- ✅ Init git + `.gitignore` (node_modules, dist, *.sqlite, .DS_Store, coverage)

## Task 1 – Jest Unit Testing (35)
Lokasi test: di dalam `src/` (sesuai deliverables)
- ⬜ Pelajari kode `src/transactions`, `src/games`, `src/game-key`, `src/database`
- ⬜ Cek setup Jest di `package.json`
- ⬜ (a) Purchase sukses → 201, `keyCode` ada, status key `SOLD` di DB
- ⬜ (b) Stok habis → 400, jumlah baris `transactions` tidak bertambah
- ⬜ (c) Game tidak ada → 404
- ⬜ Semua test lulus (`npm test`)

## Task 2 – k6 Load Testing (30)
File: `test-load.js` di root project
- ⬜ Stages: 0→50 VU (15s), tahan 50 VU (30s), 50→0 VU (15s)
- ⬜ Thresholds: `p(95)<250ms`, `http_req_failed < 2%`
- ⬜ Skenario: `GET /games`, lalu `sleep(0.5)`
- ⬜ Jalankan `k6 run test-load.js` dan cek hasil threshold

## Task 3 – Prometheus Metric (20)
- ⬜ Service metrics di app → http://localhost:3030/metrics
- ⬜ `prometheus.yml` di root project, target `localhost:3030`, `scrape_interval: 5s`
- ⬜ Cek target status UP di http://localhost:9090/targets

## Task 4 – Grafana Dashboard (15)
- ⬜ Tambah datasource Prometheus
- ⬜ Panel Memory Usage (Gauge, MB)
- ⬜ Panel Process Uptime (format hari/jam/menit/detik)
- ⬜ Panel System CPU Usage (Time Series, %)
- ⬜ Export → `boonese-gaming-dashboard.json` di root project

## Deliverables (root project)
- ⬜ `test-load.js`
- ⬜ `boonese-gaming-dashboard.json`
- ⬜ `prometheus.yml`
- ⬜ `package.json`
- ⬜ `src/` (termasuk unit test)

---

## Catatan
- Selenium tidak dipakai di soal ini.
- Hapus `boonese-gamestore.sqlite` untuk reset data (dibuat ulang otomatis saat startup).
- Repo git harus **private** (aturan soal: jangan sampai jawaban bisa dicontek).

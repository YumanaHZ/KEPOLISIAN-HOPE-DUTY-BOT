<div align="center">
  <img src="assets/logo.svg" width="150" alt="Kepolisian Hope Duty Bot Logo" />

  <h1>Kepolisian Hope Duty Bot</h1>

  <p>
    <b>Discord duty management bot untuk Kepolisian GTA Roleplay.</b><br />
    Button-based, weekly report, Google Sheets integration, SQLite storage, dan siap di-hosting di Pterodactyl.
  </p>

  <img src="assets/banner.svg" alt="Kepolisian Hope Duty Bot Banner" />

  <br />
  <br />

  <img alt="JavaScript" src="https://img.shields.io/badge/lang-JavaScript-yellow?style=for-the-badge&logo=javascript&logoColor=black" />
  <img alt="discord.js" src="https://img.shields.io/badge/discord.js-v14-5865F2?style=for-the-badge&logo=discord&logoColor=white" />
  <img alt="Node.js" src="https://img.shields.io/badge/node-%3E%3D22.12.0-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img alt="Google Sheets" src="https://img.shields.io/badge/Google%20Sheets-API-34A853?style=for-the-badge&logo=googlesheets&logoColor=white" />
  <img alt="SQLite" src="https://img.shields.io/badge/database-SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" />

  <br />
  <br />

  <b>Made with discipline by YumanaHZ</b>
</div>

---

## Tentang Project

**Kepolisian Hope Duty Bot** adalah bot Discord untuk mencatat waktu duty anggota kepolisian GTA RP tanpa perlu akses database server GTA, tanpa perlu integrasi bodycam, dan tanpa command duty manual yang ribet.

Anggota cukup klik tombol:

```txt
🟢 Duty
🔴 Off Duty
📊 Status Saya
🏆 Rekap Mingguan
```

Setelah anggota klik **Off Duty**, bot akan menghitung durasi duty dan menyimpan laporan ke **Google Spreadsheet** dalam sheet mingguan otomatis dari **Senin sampai Minggu**.

---

## Fitur Utama

| Fitur | Keterangan |
|---|---|
| Button Duty | Anggota cukup klik tombol untuk Duty / Off Duty |
| SQLite Database | Menyimpan data anggota, duty aktif, riwayat duty, dan setting bot |
| Google Sheets | Laporan otomatis masuk ke spreadsheet mingguan |
| Weekly Sheet | Sheet baru otomatis setiap minggu Senin-Minggu |
| Rekap Mingguan | Total duty per anggota dihitung otomatis |
| Role Permission | Admin memakai role `PERWIRA TINGGI`, anggota memakai role `POLISI` |
| Force Stop | Admin bisa menghentikan duty anggota yang lupa Off Duty |
| Panel Discord | Panel tombol duty bisa dibuat otomatis di channel khusus |
| Pterodactyl Ready | Struktur project siap di-hosting di Pterodactyl |

---

## Preview Tampilan Google Sheets

Output spreadsheet dibuat rapi dengan layout:

```txt
A1:J2   = Judul Weekly Duty Report
A4:J4   = Header Log Duty
A5:J    = Isi Log Duty
K       = Kolom pemisah
L1:S2   = Judul Rekap Total Duty Mingguan
L4:S4   = Header Rekap
L5:S    = Isi Rekap
```

Kolom log duty:

```txt
NO | TANGGAL | DISCORD ID | NAMA DISCORD | NAMA IC | DIVISI | PANGKAT | MULAI DUTY | SELESAI DUTY | DURASI DUTY
```

Kolom rekap mingguan:

```txt
NO | DISCORD ID | NAMA DISCORD | NAMA IC | DIVISI | PANGKAT | TOTAL DUTY | JUMLAH SESI
```

---

## Struktur Project

```txt
kepolisian-hope-duty-bot/
├── assets/
│   ├── banner.svg
│   └── logo.svg
├── src/
│   ├── buttons/
│   │   ├── dutyStart.js
│   │   ├── dutyStop.js
│   │   ├── dutyStatus.js
│   │   └── dutyWeekly.js
│   ├── commands/
│   │   └── admin/
│   │       ├── dutyadmin.js
│   │       ├── member.js
│   │       ├── rekap.js
│   │       └── setup.js
│   ├── components/
│   │   └── dutyPanel.js
│   ├── database/
│   │   ├── db.js
│   │   ├── duty.js
│   │   ├── members.js
│   │   └── settings.js
│   ├── events/
│   │   ├── interactionCreate.js
│   │   └── ready.js
│   ├── scripts/
│   │   └── initDatabase.js
│   ├── services/
│   │   ├── durationService.js
│   │   ├── dutyService.js
│   │   ├── googleSheets.js
│   │   ├── permissionService.js
│   │   └── weekService.js
│   ├── utils/
│   │   ├── embeds.js
│   │   ├── formatTime.js
│   │   └── logger.js
│   ├── config.js
│   ├── deploy-commands.js
│   └── index.js
├── data/
├── .env.example
├── .gitignore
├── index.js
├── package.json
├── service-account.example.json
└── README.md
```

---

## Requirement

Pastikan sudah menggunakan:

```txt
Node.js 22.12.0 atau lebih baru
npm
Discord Bot Token
Google Cloud Service Account
Google Spreadsheet
```

Untuk Pterodactyl, gunakan Docker Image Node.js 22, misalnya:

```txt
ghcr.io/ptero-eggs/yolks:nodejs_22
```

---

## Instalasi Lokal

### 1. Clone repository

```bash
git clone https://github.com/YumanaHZ/kepolisian-hope-duty-bot.git
```

### 2. Masuk folder project

```bash
cd kepolisian-hope-duty-bot
```

### 3. Install dependency

```bash
npm install
```

### 4. Salin file environment

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux / macOS:

```bash
cp .env.example .env
```

### 5. Isi file `.env`

```env
DISCORD_TOKEN=ISI_TOKEN_BOT_DISCORD_KAMU
CLIENT_ID=ISI_APPLICATION_ID_BOT_KAMU
GUILD_ID=ISI_SERVER_ID_DISCORD_KAMU
ADMIN_ROLE_ID=ISI_ROLE_ID_PERWIRA_TINGGI
MEMBER_ROLE_ID=ISI_ROLE_ID_POLISI
DUTY_LOG_CHANNEL_ID=ISI_CHANNEL_ID_DUTY_LOG
REKAP_CHANNEL_ID=ISI_CHANNEL_ID_DUTY_REKAP
SPREADSHEET_ID=ISI_ID_GOOGLE_SPREADSHEET_KAMU
GOOGLE_CREDENTIALS_PATH=./service-account.json
TIMEZONE=Asia/Jakarta
MAX_DUTY_HOURS=12
DATA_DIR=./data
```

Keterangan role:

```txt
ADMIN_ROLE_ID  = ID role PERWIRA TINGGI
MEMBER_ROLE_ID = ID role POLISI
```

---

## Setup Discord Bot

### 1. Buat aplikasi bot

```txt
Discord Developer Portal
↓
Applications
↓
New Application
↓
Bot
↓
Reset Token / Copy Token
```

Masukkan token ke `.env`:

```env
DISCORD_TOKEN=TOKEN_BOT_KAMU
```

### 2. Ambil Application ID

```txt
Discord Developer Portal
↓
Applications
↓
General Information
↓
Application ID
```

Masukkan ke `.env`:

```env
CLIENT_ID=APPLICATION_ID_BOT_KAMU
```

### 3. Aktifkan Developer Mode Discord

```txt
Discord Settings
↓
Advanced
↓
Developer Mode ON
```

Ambil ID server, role, dan channel dengan klik kanan lalu **Copy ID**.

### 4. Invite bot ke server

Di OAuth2 URL Generator, centang scope:

```txt
bot
applications.commands
```

Untuk testing awal, permission bot bisa memakai:

```txt
Administrator
```

---

## Setup Google Service Account

Bot membutuhkan service account agar bisa menulis ke Google Spreadsheet.

### 1. Buat Google Spreadsheet

Buat spreadsheet baru, contoh nama:

```txt
REKAP DUTY ANGGOTA
```

Ambil ID dari URL:

```txt
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_KAMU/edit
```

Masukkan ke `.env`:

```env
SPREADSHEET_ID=SPREADSHEET_ID_KAMU
```

### 2. Buat service account

```txt
Google Cloud Console
↓
IAM & Admin
↓
Service Accounts
↓
Create Service Account
```

Nama yang disarankan:

```txt
kepolisian-hope-duty-bot
```

### 3. Buat key JSON

```txt
Service Account
↓
Keys
↓
Add Key
↓
Create New Key
↓
JSON
↓
Create
```

Rename file download menjadi:

```txt
service-account.json
```

Letakkan di folder utama project:

```txt
kepolisian-hope-duty-bot/service-account.json
```

### 4. Share spreadsheet ke service account

Buka `service-account.json`, cari:

```json
"client_email": "nama-service-account@project-id.iam.gserviceaccount.com"
```

Buka Google Spreadsheet:

```txt
Share
↓
Masukkan client_email
↓
Role: Editor
↓
Share
```

> Jangan upload `.env` dan `service-account.json` ke GitHub. File tersebut sudah masuk `.gitignore`.

---

## Menjalankan Bot

### 1. Inisialisasi database

```bash
npm run init-db
```

### 2. Deploy slash command admin

```bash
npm run deploy
```

### 3. Jalankan bot

```bash
npm start
```

Output yang diharapkan:

```txt
[INFO] Bot online sebagai NamaBot#0000
[INFO] Google Sheets: aktif
```

---

## Setup di Discord

### 1. Buat channel

```txt
#duty-panel
#duty-log
#duty-rekap
```

### 2. Setup role dan channel

```txt
/setup config admin_role:@PERWIRA TINGGI member_role:@POLISI duty_log_channel:#duty-log rekap_channel:#duty-rekap
```

### 3. Buat panel duty

```txt
/setup panel channel:#duty-panel
```

Bot akan membuat panel:

```txt
📋 DUTY PANEL GTA RP

🟢 Duty
🔴 Off Duty
📊 Status Saya
🏆 Rekap Mingguan
```

### 4. Tambahkan anggota

```txt
/member add user:@NamaUser nama_ic:Nama IC pangkat:Pangkat divisi:POLISI
```

Contoh:

```txt
/member add user:@Yumana nama_ic:Yumana De Castro pangkat:KOMBES divisi:POLISI
```

---

## Cara Penggunaan

### Mulai duty

Anggota klik:

```txt
🟢 Duty
```

Bot akan menyimpan jam mulai ke SQLite.

### Selesai duty

Anggota klik:

```txt
🔴 Off Duty
```

Bot akan:

```txt
Mengambil jam mulai
Mengambil jam selesai
Menghitung durasi
Menyimpan log ke SQLite
Menulis laporan ke Google Spreadsheet
Update rekap mingguan
```

### Cek status

Anggota klik:

```txt
📊 Status Saya
```

### Rekap mingguan

Anggota/admin klik:

```txt
🏆 Rekap Mingguan
```

Atau admin menjalankan:

```txt
/rekap weekly limit:20
```

---

## Command Admin

| Command | Fungsi |
|---|---|
| `/setup config` | Mengatur role dan channel bot |
| `/setup panel` | Membuat panel tombol duty |
| `/member add` | Menambahkan anggota |
| `/member edit` | Mengedit data anggota |
| `/member remove` | Menonaktifkan anggota |
| `/member list` | Melihat daftar anggota |
| `/dutyadmin active` | Melihat anggota yang sedang duty |
| `/dutyadmin forcestop` | Menghentikan duty anggota secara paksa |
| `/rekap weekly` | Melihat rekap mingguan |
| `/rekap syncsheet` | Sinkron ulang rekap ke Google Sheets |

---

## Hosting di Pterodactyl

### 1. Upload file ke `/home/container`

Upload file/folder berikut:

```txt
assets/
src/
data/
.env.example
.gitignore
index.js
package.json
README.md
service-account.example.json
```

Jangan upload:

```txt
node_modules/
.env
service-account.json
```

Untuk server production, buat `.env` dan upload `service-account.json` langsung di panel Pterodactyl.

### 2. Docker Image

Gunakan Node.js 22:

```txt
ghcr.io/ptero-eggs/yolks:nodejs_22
```

Jika masih muncul:

```txt
v12.22.12
```

berarti image masih salah dan bot tidak akan berjalan.

### 3. MAIN_FILE

Isi:

```txt
src/index.js
```

Project ini juga menyediakan root `index.js` sebagai fallback untuk Pterodactyl.

### 4. Startup Command

Gunakan:

```bash
if [ -f /home/container/package.json ]; then npm install; fi; npm start
```

### 5. Jalankan command setup

Jika panel mendukung console command, jalankan:

```bash
npm run init-db
```

```bash
npm run deploy
```

```bash
npm start
```

Jika hanya bisa 1 startup command, jalankan sementara satu per satu:

```bash
npm run init-db
```

lalu:

```bash
npm run deploy
```

lalu kembalikan ke:

```bash
if [ -f /home/container/package.json ]; then npm install; fi; npm start
```

---

## Troubleshooting

### Slash command tidak muncul

Jalankan:

```bash
npm run deploy
```

Pastikan bot di-invite dengan scope:

```txt
bot
applications.commands
```

### Error `Missing Access`

Cek:

```txt
CLIENT_ID benar
GUILD_ID benar
Bot sudah masuk server
Bot diinvite dengan applications.commands
```

### Error `Cannot find module node:path`

Penyebab:

```txt
Node.js terlalu lama
```

Solusi:

```txt
Gunakan Node.js 22
```

### Bot online tapi tidak menulis ke spreadsheet

Cek:

```txt
SPREADSHEET_ID benar
service-account.json ada
GOOGLE_CREDENTIALS_PATH=./service-account.json
Spreadsheet sudah dishare ke client_email sebagai Editor
Google Sheets API sudah aktif
```

### Sheet ingin direset

Hapus tab mingguan saja, contoh:

```txt
Duty 11-05-2026 s/d 17-05-2026
```

Lalu lakukan Duty dan Off Duty ulang. Bot akan membuat sheet mingguan baru otomatis.

---

## Catatan Keamanan

File berikut tidak boleh diupload ke GitHub:

```txt
.env
service-account.json
data/database.sqlite
```

File tersebut sudah ditambahkan ke `.gitignore`.

---

## Roadmap Pengembangan

- [x] Button Duty / Off Duty
- [x] SQLite database
- [x] Google Spreadsheet weekly report
- [x] Rekap mingguan otomatis
- [x] Layout spreadsheet rapi
- [x] Pterodactyl ready
- [ ] Leaderboard bulanan
- [ ] Export PDF report
- [ ] Auto warning duty terlalu lama
- [ ] Dashboard web admin
- [ ] Multi faction / multi division mode

---

## Author

<div align="center">
  <h3>YumanaHZ</h3>
  <p>Developer & maintainer of Kepolisian Hope Duty Bot.</p>

  <img alt="Made by YumanaHZ" src="https://img.shields.io/badge/Made%20by-YumanaHZ-D4AF37?style=for-the-badge" />
</div>

---

## License

This project is licensed under the MIT License.

```txt
Copyright (c) 2026 YumanaHZ
```

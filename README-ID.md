# WEB TO APK PRO

## Fitur
- Konversi URL HTTPS menjadi aplikasi Android WebView.
- Custom nama aplikasi dan package name.
- Upload gambar ikon dari HP (PNG/JPG/WEBP, opsional); gambar otomatis diperkecil.
- Warna tema dan latar splash screen.
- Build APK debug otomatis.
- Build APK release signed jika signing secrets telah diatur.
- GitHub Actions menjadi riwayat build dan tempat mengambil artifact.

## 1. GitHub
Buat repository baru, misalnya `web-to-apk`. Upload seluruh isi ZIP ini ke root repository pada branch `main`. Pastikan `.github/workflows/build-apk.yml` tetap pada jalur tersebut.

## 2. GitHub token
Buat token dengan izin memicu workflow pada repository. Classic PAT dapat memakai scope `repo` dan `workflow`; untuk fine-grained token berikan Actions: Read and write serta Metadata: Read-only. Jangan pernah menaruh token di frontend.

## 3. Deploy Cloudflare Worker
Jalankan:
```bash
npm install
npx wrangler login
npx wrangler deploy
```
Atur di Worker > Settings > Variables and Secrets:
- Secret `GH_TOKEN`: token GitHub
- Secret `BUILD_KEY`: kunci akses rahasia buatan sendiri
- Variable `GH_OWNER`: username pemilik repo
- Variable `GH_REPO`: `web-to-apk`
- Variable `GH_WORKFLOW`: `build-apk.yml`
- Variable `GH_BRANCH`: `main`

## 4. Gunakan converter
Buka URL Worker. Isi URL HTTPS website, nama aplikasi, package name, gambar ikon dari galeri (opsional), warna tema, warna splash, dan BUILD_KEY. Tekan Buat APK. Link GitHub Actions akan muncul. Buka run yang selesai dan unduh artifact `WEB-TO-APK`, lalu ekstrak ZIP untuk mendapatkan APK.

## 5. APK release signed (opsional)
Untuk mengaktifkan release signed, buat Android keystore milik sendiri dan simpan ke GitHub repository Settings > Secrets and variables > Actions:
- `ANDROID_KEYSTORE_BASE64`: isi file keystore dalam format Base64 satu baris
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Jangan kehilangan keystore dan password: pembaruan aplikasi Android harus menggunakan kunci tanda tangan yang sama. Jika secrets belum tersedia, workflow tetap menghasilkan debug APK. APK release hanya dihasilkan jika keempat secrets tersedia.

## Catatan
- Output awal debug APK dapat dipasang untuk uji coba; signed release memerlukan keystore sendiri.
- Website harus publik, HTTPS, dan kompatibel dengan Android WebView.
- Splash screen pada paket ini berupa warna latar saat aplikasi mulai, bukan halaman animasi custom.
- Riwayat proses berada di GitHub Actions, belum ada riwayat build tersimpan dalam dashboard converter.
- ZIP/HTML upload sebagai sumber aplikasi belum didukung; versi ini menerima URL website.
- Gunakan hanya website yang kamu miliki atau berhak bungkus.

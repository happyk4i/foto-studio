// Menyalin dist/index.html ke tiap rute publik dengan <title>/<description> sendiri.
// SPA tetap SPA; ini hanya supaya crawler & preview WhatsApp tidak melihat judul kosong.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const ROUTES = [
  ["galeri", "Galeri Foto", "Contoh hasil sesi prewedding, wisuda, keluarga, dan produk di Mutu Studio."],
  ["paket", "Paket & Harga", "Daftar paket foto beserta durasi dan harga. Tanpa biaya tersembunyi."],
  ["booking", "Ajukan Jadwal", "Pilih layanan, paket, dan jam kosong, lalu kirim pengajuan booking."],
  ["tentang", "Tentang Studio", "Alamat, jam operasional, dan cara kerja Mutu Studio."],
  ["kontak", "Kontak", "WhatsApp, Instagram, dan lokasi Mutu Studio di Metro, Lampung."],
];

const dist = "dist";
const shell = await readFile(join(dist, "index.html"), "utf8");

for (const [route, title, description] of ROUTES) {
  const html = shell
    .replace(/<title>[^<]*<\/title>/, `<title>${title} — Mutu Studio</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*(")/,
      `$1${description}$2`,
    );
  const file = join(dist, route, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

console.log(`prerender: ${ROUTES.length} rute publik + shell SPA`);

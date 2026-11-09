// Saklar domain: pindahkan mutustudio.store ke tunnel laptop klien, atau balikkan.
//   node scripts/saklar-klien.mjs          → ke tunnel klien
//   node scripts/saklar-klien.mjs --balik  → balik ke tunnel laptop ini
//
// Aman: kalau tunnel tujuan belum punya konektor aktif, DNS TIDAK diubah.
// Kalau setelah dipindah situs tidak merespons, otomatis dibalikkan.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const BIN = process.env.CLOUDFLARED ?? "C:/Users/Pongo/.local/bin/cloudflared.exe";
const HOSTS = ["mutustudio.store", "www.mutustudio.store"];

// Selalu pakai UUID: cloudflared mencocokkan nama secara prefix, sehingga
// "mutustudio-klien" bisa salah dianggap "mutustudio".
const TUNNELS = {
  klien: { id: "2a200921-9d86-485e-bdbb-6428415d3bf7", label: "laptop klien" },
  sendiri: { id: "f2928777-124d-4035-a345-fa91693228b0", label: "laptop ini" },
};

const target = process.argv.includes("--balik") ? TUNNELS.sendiri : TUNNELS.klien;
const fallback = target === TUNNELS.sendiri ? TUNNELS.klien : TUNNELS.sendiri;

const run = (args) => execFileSync(BIN, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

function connectorCount(id) {
  const info = run(["tunnel", "info", id]);
  return info
    .split("\n")
    .filter((line) => /^[0-9a-f]{8}-[0-9a-f-]{27}\s+\d{4}-/.test(line.trim()) && /1x[a-z]{3}\d{2}/.test(line))
    .length;
}

async function siteOk() {
  try {
    const response = await fetch("https://mutustudio.store/", { signal: AbortSignal.timeout(15000) });
    const body = await response.text();
    return response.ok && body.includes("<title>");
  } catch {
    return false;
  }
}

function switchTo(tunnel) {
  for (const host of HOSTS) {
    console.log(`▸ ${host} → ${tunnel.label}`);
    run(["tunnel", "route", "dns", "--overwrite-dns", tunnel.id, host]);
  }
}

if (!existsSync(BIN)) {
  console.error(`✗ cloudflared tidak ditemukan di ${BIN}\n  Set env CLOUDFLARED ke path binary-nya.`);
  process.exit(1);
}

console.log(`▸ Memeriksa koneksi tunnel ${target.label} (${target.id.slice(0, 8)}…)`);
const live = connectorCount(target.id);
if (live === 0) {
  console.error(
    `✗ Tunnel ${target.label} belum tersambung ke Cloudflare.\n` +
      `  Nyalakan dulu di mesin tujuan (cloudflared tunnel run …), lalu ulangi. DNS TIDAK diubah.`,
  );
  process.exit(2);
}
console.log(`✓ ${live} konektor aktif.`);

switchTo(target);
await new Promise((resolve) => setTimeout(resolve, 5000));

if (await siteOk()) {
  console.log(`✓ https://mutustudio.store/ merespons — sekarang dilayani ${target.label}.`);
  process.exit(0);
}

console.error(`✗ Situs tidak merespons setelah dipindah. Mengembalikan ke ${fallback.label}…`);
switchTo(fallback);
console.error("  Dibatalkan. Periksa tunnel di mesin tujuan.");
process.exit(3);

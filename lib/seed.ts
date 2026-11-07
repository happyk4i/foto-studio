import { IMG, photo } from "@/lib/media";
import type { Studio } from "@/lib/types";

/**
 * Data awal untuk seeding (lihat supabase/migrations/…_seed.sql).
 * Dipakai juga sebagai fallback saat env Supabase belum diisi, supaya
 * landing tetap bisa dirender saat development tanpa kredensial.
 */
export const SEED_STUDIOS: Studio[] = [
  {
    slug: "studio-senja",
    name: "Studio Senja",
    city: "Jakarta Selatan",
    priceFrom: 350000,
    type: "Prewedding",
    rating: 4.9,
    reviewCount: 128,
    facilities: ["Natural light", "Makeup room", "Parkir"],
    image: photo(IMG.prewedding, 800),
    alt: "Pasangan pengantin berpose di area upacara penuh dekorasi bunga",
  },
  {
    slug: "ruang-putih",
    name: "Ruang Putih",
    city: "Bandung",
    priceFrom: 275000,
    type: "Wisuda",
    rating: 4.8,
    reviewCount: 94,
    facilities: ["Backdrop polos", "Properti toga", "AC"],
    image: photo(IMG.grads, 800),
    alt: "Wisudawan merayakan kelulusan di halaman kampus",
  },
  {
    slug: "rumah-cahaya",
    name: "Rumah Cahaya",
    city: "Yogyakarta",
    priceFrom: 300000,
    type: "Keluarga",
    rating: 4.9,
    reviewCount: 156,
    facilities: ["Ruang keluarga", "Natural light", "Parkir"],
    image: photo(IMG.familyField, 800),
    alt: "Keluarga berjalan bergandengan di padang rumput",
  },
  {
    slug: "lensa-pagi",
    name: "Lensa Pagi",
    city: "Surabaya",
    priceFrom: 320000,
    type: "Produk",
    rating: 4.7,
    reviewCount: 62,
    facilities: ["Meja produk", "Softbox", "Edit basic"],
    image: photo(IMG.watch, 800),
    alt: "Jam tangan putih dipotret di latar terang",
  },
  {
    slug: "studio-kayu",
    name: "Studio Kayu",
    city: "Semarang",
    priceFrom: 295000,
    type: "Prewedding",
    rating: 4.8,
    reviewCount: 71,
    facilities: ["Set kayu", "Makeup room", "WiFi"],
    image: photo(IMG.chairs, 800),
    alt: "Dua kursi berdekorasi bunga di area terbuka",
  },
  {
    slug: "cahaya-lembut",
    name: "Cahaya Lembut",
    city: "Denpasar",
    priceFrom: 265000,
    type: "Wisuda",
    rating: 4.6,
    reviewCount: 58,
    facilities: ["Backdrop linen", "Natural light", "Parkir"],
    image: photo(IMG.beach, 800),
    alt: "Tiga orang berjalan di tepi pantai saat sesi foto",
  },
];

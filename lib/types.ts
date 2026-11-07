export type SessionType = "Prewedding" | "Wisuda" | "Keluarga" | "Produk";
export type FilterValue = "Semua" | SessionType;

export type Studio = {
  slug: string;
  name: string;
  city: string;
  priceFrom: number;
  type: SessionType;
  rating: number;
  reviewCount: number;
  facilities: string[];
  image: string;
  alt: string;
};

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export const rupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

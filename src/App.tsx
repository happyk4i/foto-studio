import { Navigate, Route, Routes } from "react-router-dom";
import { PublicLayout } from "@/components/public-layout";
import { HomePage } from "@/pages/home";
import { PortofolioPage } from "@/pages/portofolio";
import { PaketPage } from "@/pages/paket";
import { BookingPage } from "@/pages/booking";
import { BookingStatusPage } from "@/pages/booking-status";
import { TentangPage } from "@/pages/tentang";
import { KontakPage } from "@/pages/kontak";
import { MasukPage } from "@/pages/masuk";
import { AdminLayout } from "@/pages/admin/layout";
import { AdminDashboard } from "@/pages/admin/dashboard";
import { AdminBooking } from "@/pages/admin/booking";
import { AdminJadwal } from "@/pages/admin/jadwal";
import { AdminTransaksi } from "@/pages/admin/transaksi";
import { AdminPendapatan } from "@/pages/admin/pendapatan";
import { AdminPaket } from "@/pages/admin/paket";
import { AdminDiskon } from "@/pages/admin/diskon";
import { AdminPortofolio } from "@/pages/admin/portofolio";
import { AdminPengaturan } from "@/pages/admin/pengaturan";
import { AdminInvoice } from "@/pages/admin/invoice";
import { AdminSeleksi } from "@/pages/admin/seleksi";
import { SeleksiPage } from "@/pages/seleksi";
import { NotFoundPage } from "@/pages/not-found";

export function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/portofolio" element={<PortofolioPage />} />
        <Route path="/galeri" element={<Navigate to="/portofolio" replace />} />
        <Route path="/paket" element={<PaketPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/booking/:kode" element={<BookingStatusPage />} />
        <Route path="/tentang" element={<TentangPage />} />
        <Route path="/kontak" element={<KontakPage />} />
      </Route>

      <Route path="/masuk" element={<MasukPage />} />
      <Route path="/seleksi/:kode" element={<SeleksiPage />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="booking" element={<AdminBooking />} />
        <Route path="jadwal" element={<AdminJadwal />} />
        <Route path="transaksi" element={<AdminTransaksi />} />
        <Route path="pendapatan" element={<AdminPendapatan />} />
        <Route path="paket" element={<AdminPaket />} />
        <Route path="portofolio" element={<AdminPortofolio />} />
        <Route path="diskon" element={<AdminDiskon />} />
        <Route path="galeri" element={<Navigate to="/admin/portofolio" replace />} />
        <Route path="seleksi" element={<AdminSeleksi />} />
        <Route path="pengaturan" element={<AdminPengaturan />} />
        <Route path="invoice/:kode" element={<AdminInvoice />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

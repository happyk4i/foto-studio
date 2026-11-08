import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Ringkasan", to: "/admin", end: true },
  { label: "Booking", to: "/admin/booking" },
  { label: "Jadwal", to: "/admin/jadwal" },
  { label: "Transaksi", to: "/admin/transaksi" },
  { label: "Pendapatan", to: "/admin/pendapatan" },
  { label: "Paket", to: "/admin/paket" },
  { label: "Portofolio", to: "/admin/portofolio" },
  { label: "Kode diskon", to: "/admin/diskon" },
  { label: "Seleksi", to: "/admin/seleksi" },
  { label: "Pengaturan", to: "/admin/pengaturan" },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ok" | "denied">("checking");

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        if (!cancelled) navigate("/masuk", { replace: true });
        return;
      }

      const { data } = await supabase.from("admin_users").select("user_id").limit(1);
      if (cancelled) return;

      if (!data?.length) {
        setState("denied");
        return;
      }
      setState("ok");
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function logout() {
    await supabase.auth.signOut();
    navigate("/masuk", { replace: true });
  }

  if (state === "checking") {
    return (
      <div className="grid min-h-dvh place-items-center text-[14px] text-ink-soft">Memeriksa akses…</div>
    );
  }

  if (state === "denied") {
    return (
      <div className="grid min-h-dvh place-items-center px-5">
        <div className="max-w-[38ch] text-center">
          <h1 className="text-[20px] font-extrabold text-ink">Bukan akun admin</h1>
          <p className="mt-2 text-[13.5px] text-ink-soft">
            Akun ini tidak punya akses ke panel studio.
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-5 min-h-11 rounded-full bg-primary px-5 text-[14px] font-bold text-on-primary"
          >
            Keluar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-line bg-surface/85">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-2.5">
              <img src="/logo-mark.png" alt="" width={32} height={30} className="size-8 object-contain" />
              <span className="text-[15px] font-extrabold tracking-[-0.02em] text-ink">
                Mutu <span className="text-accent">Studio</span>
              </span>
            </a>
            <span className="rounded-full border border-ink/20 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-ink">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-1">
            <a
              href="/"
              className="hidden min-h-10 items-center rounded-full px-3 text-[13px] font-semibold text-ink-soft hover:bg-surface-muted hover:text-ink sm:flex"
            >
              Lihat situs ↗
            </a>
            <button
              type="button"
              onClick={logout}
              className="min-h-10 rounded-full px-3 text-[13px] font-semibold text-ink-soft hover:bg-surface-muted hover:text-ink"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="wrap grid gap-6 py-8 lg:grid-cols-[200px_1fr] lg:gap-10">
        <aside>
          <nav aria-label="Navigasi admin" className="flex gap-1 overflow-x-auto no-scrollbar lg:flex-col">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[13.5px] font-semibold transition-colors",
                    isActive ? "bg-primary/10 text-primary" : "text-ink-soft hover:bg-surface-muted hover:text-ink",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

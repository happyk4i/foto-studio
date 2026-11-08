import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";

export function MasukPage() {
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });

    if (error) {
      setPending(false);
      toast.error("Email atau password salah.");
      return;
    }

    const { data } = await supabase.from("admin_users").select("user_id").limit(1);
    setPending(false);

    if (!data?.length) {
      await supabase.auth.signOut();
      toast.error("Akun ini bukan admin studio.");
      return;
    }

    toast.success("Berhasil masuk.");
    navigate("/admin", { replace: true });
  }

  return (
    <div className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-[380px]">
        <div className="mb-6 flex items-center gap-2.5">
          <img src="/logo-mark.png" alt="Mutu Studio" width={40} height={37} className="size-10 object-contain" />
          <span className="text-[16px] font-extrabold tracking-[-0.02em] text-ink">
            Mutu <span className="text-accent">Studio</span>
          </span>
        </div>

        <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Masuk admin</h1>
        <p className="mt-1 text-[13.5px] text-ink-soft">
          Halaman ini hanya untuk pengelola studio.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-[12.5px] font-bold text-ink">Email</span>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
            />
          </label>

          <label className="block">
            <span className="text-[12.5px] font-bold text-ink">Password</span>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[14px] text-ink"
            />
          </label>

          <Button type="submit" block size="lg" disabled={pending}>
            {pending ? "Memproses…" : "Masuk"}
          </Button>
        </form>

        <p className="mt-5 text-center text-[12.5px] text-ink-soft">
          <a href="/" className="font-semibold text-primary hover:text-primary-hover">
            ← Kembali ke situs
          </a>
        </p>
      </div>
    </div>
  );
}

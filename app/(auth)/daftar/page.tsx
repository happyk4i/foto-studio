"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ButtonApp } from "@/components/atoms/button-app";
import { InputApp } from "@/components/atoms/input-app";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

export default function RegisterPage() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: String(form.get("email")),
      password: String(form.get("password")),
      options: {
        data: { full_name: String(form.get("full_name")) },
        emailRedirectTo: `${window.location.origin}/masuk`,
      },
    });

    setPending(false);

    if (error) {
      toast.error(getSupabaseErrorMessage(error));
      return;
    }

    if (data.session) {
      toast.success("Akun dibuat. Selamat datang!");
      router.push("/akun");
      router.refresh();
      return;
    }

    toast.success("Cek email untuk verifikasi, lalu masuk.");
    router.push("/masuk");
  }

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Buat akun Studioin</h1>
      <p className="mt-1.5 text-[14px] text-ink-soft">
        Gratis. Kamu hanya membayar saat melakukan booking.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Nama lengkap</Label>
          <InputApp id="full_name" name="full_name" required autoComplete="name" placeholder="Nama kamu" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <InputApp id="email" name="email" type="email" required autoComplete="email" placeholder="nama@email.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <InputApp
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
          />
        </div>
        <ButtonApp type="submit" block disabled={pending} size="lg">
          {pending ? "Memproses…" : "Daftar"}
        </ButtonApp>
      </form>

      <p className="mt-5 text-center text-[13px] text-ink-soft">
        Sudah punya akun?{" "}
        <a href="/masuk" className="font-bold text-primary hover:text-primary-hover">
          Masuk
        </a>
      </p>
    </div>
  );
}

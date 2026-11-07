"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { ButtonApp } from "@/components/atoms/button-app";
import { InputApp } from "@/components/atoms/input-app";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseErrorMessage } from "@/lib/supabase-error";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/akun";
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });

    setPending(false);

    if (error) {
      toast.error(getSupabaseErrorMessage(error));
      return;
    }

    toast.success("Berhasil masuk.");
    router.push(next);
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Masuk ke Studioin</h1>
      <p className="mt-1.5 text-[14px] text-ink-soft">
        Kelola booking dan jadwal sesi fotomu di satu tempat.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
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
            autoComplete="current-password"
            placeholder="Minimal 8 karakter"
          />
        </div>
        <ButtonApp type="submit" block disabled={pending} size="lg">
          {pending ? "Memproses…" : "Masuk"}
        </ButtonApp>
      </form>

      <p className="mt-5 text-center text-[13px] text-ink-soft">
        Belum punya akun?{" "}
        <a href="/daftar" className="font-bold text-primary hover:text-primary-hover">
          Daftar gratis
        </a>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-[14px] text-ink-soft">Memuat…</p>}>
      <LoginForm />
    </Suspense>
  );
}

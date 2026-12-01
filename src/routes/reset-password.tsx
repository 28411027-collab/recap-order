import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Atur Ulang Kata Sandi — orderanjiao" },
      { name: "description", content: "Buat kata sandi baru untuk akun orderanjiao kamu." },
      { property: "og:title", content: "Atur Ulang Kata Sandi — orderanjiao" },
      { property: "og:description", content: "Buat kata sandi baru untuk akun orderanjiao kamu." },
    ],
  }),
  component: AturUlangSandi,
});

function AturUlangSandi() {
  const navigate = useNavigate();
  const [sandi, setSandi] = useState("");
  const [memuat, setMemuat] = useState(false);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    setMemuat(true);
    const { error } = await supabase.auth.updateUser({ password: sandi });
    setMemuat(false);
    if (error) {
      toast.error("Gagal menyimpan kata sandi", { description: error.message });
      return;
    }
    toast.success("Kata sandi baru tersimpan ♡");
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <form onSubmit={kirim} className="card-cute w-full max-w-sm p-8 animate-rise">
        <div className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground"><KeyRound className="size-5" /></div>
        <h1 className="mt-5 text-3xl italic font-medium">Kata sandi baru</h1>
        <p className="mt-1 text-sm text-muted-foreground">Buat kata sandi baru yang mudah kamu ingat.</p>
        <div className="mt-6 grid gap-1.5">
          <Label htmlFor="sandi" className="text-xs font-semibold text-muted-foreground">Kata sandi baru</Label>
          <Input id="sandi" type="password" required minLength={6} value={sandi} onChange={(e) => setSandi(e.target.value)} />
        </div>
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={memuat}>{memuat ? "Menyimpan…" : "Simpan"}</Button>
      </form>
    </div>
  );
}

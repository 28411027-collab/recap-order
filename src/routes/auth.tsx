import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import ilustrasi from "@/assets/ilustrasi-sambutan.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Masuk — orderanjiao" },
      { name: "description", content: "Masuk ke orderanjiao untuk mengelola pesanan, keuangan, pengingat, dan catatanmu." },
      { property: "og:title", content: "Masuk — orderanjiao" },
      { property: "og:description", content: "Masuk ke orderanjiao untuk mengelola pesanan dan keuanganmu." },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard" });
  },
  component: HalamanMasuk,
});

type Mode = "masuk" | "daftar" | "lupa";

function HalamanMasuk() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("masuk");
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    setMemuat(true);
    setInfo(null);
    try {
      if (mode === "masuk") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: sandi });
        if (error) throw error;
        navigate({ to: "/dashboard" });
      } else if (mode === "daftar") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: sandi,
          options: { emailRedirectTo: window.location.origin + "/dashboard" },
        });
        if (error) throw error;
        if (data.session) navigate({ to: "/dashboard" });
        else setInfo("Cek email kamu untuk konfirmasi akun, lalu masuk di sini ♡");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setInfo("Link atur ulang kata sandi sudah dikirim ke email kamu.");
      }
    } catch (err) {
      const pesan = err instanceof Error ? err.message : String(err);
      toast.error(pesan.includes("Invalid login") ? "Email atau kata sandi salah" : pesan);
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img src={ilustrasi} alt="Ilustrasi bunga pastel, buku catatan, dan kado" width={1280} height={896} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-8 bottom-8 rounded-3xl bg-card/85 p-6 shadow-card backdrop-blur-md">
          <p className="font-display text-2xl italic leading-snug">“Setiap pesanan kecil adalah langkah menuju mimpi besar.”</p>
          <p className="mt-2 text-sm text-muted-foreground">— catatan untuk diri sendiri ♡</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm animate-rise">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
              <Heart className="size-4 fill-current" />
            </span>
            <span className="font-display text-3xl italic font-medium">orderanjiao</span>
          </div>

          <h1 className="mt-8 text-4xl font-medium italic">
            {mode === "masuk" ? "Halo lagi ♡" : mode === "daftar" ? "Buat akunmu" : "Lupa kata sandi?"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "masuk"
              ? "Masuk untuk lanjut merekap orderanmu."
              : mode === "daftar"
                ? "Satu akun untuk semua catatan jualanmu."
                : "Masukkan email, kami kirimkan link untuk atur ulang."}
          </p>

          <form onSubmit={kirim} className="mt-7 grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-muted-foreground">Email</Label>
              <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamu@email.com" />
            </div>
            {mode !== "lupa" && (
              <div className="grid gap-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="sandi" className="text-xs font-semibold text-muted-foreground">Kata sandi</Label>
                  {mode === "masuk" && (
                    <button type="button" onClick={() => setMode("lupa")} className="text-xs font-semibold text-accent-foreground hover:underline">
                      Lupa kata sandi?
                    </button>
                  )}
                </div>
                <Input id="sandi" type="password" required minLength={6} autoComplete={mode === "masuk" ? "current-password" : "new-password"} value={sandi} onChange={(e) => setSandi(e.target.value)} placeholder="••••••••" />
              </div>
            )}
            {info && <p className="rounded-2xl bg-sage px-4 py-3 text-sm text-sage-foreground">{info}</p>}
            <Button type="submit" size="lg" disabled={memuat} className="w-full">
              {memuat ? "Tunggu sebentar…" : mode === "masuk" ? "Masuk" : mode === "daftar" ? "Daftar" : "Kirim link"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "masuk" ? (
              <>Belum punya akun? <button onClick={() => { setMode("daftar"); setInfo(null); }} className={cn("font-semibold text-accent-foreground hover:underline")}>Daftar</button></>
            ) : (
              <>Sudah punya akun? <button onClick={() => { setMode("masuk"); setInfo(null); }} className={cn("font-semibold text-accent-foreground hover:underline")}>Masuk</button></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
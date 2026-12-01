import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Heart, NotebookPen, ShoppingBag, Wallet } from "lucide-react";

import ilustrasi from "@/assets/ilustrasi-sambutan.jpg";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "orderanjiao — Rekap orderan pribadi yang cantik" },
      { name: "description", content: "Catat pesanan, pantau keuntungan, kelola keuangan, buat pengingat, dan simpan catatan jualanmu di satu tempat." },
      { property: "og:title", content: "orderanjiao — Rekap orderan pribadi yang cantik" },
      { property: "og:description", content: "Catat pesanan, pantau keuntungan, kelola keuangan, dan simpan catatan jualanmu." },
    ],
  }),
  component: Beranda,
});

const fitur = [
  { ikon: ShoppingBag, judul: "Riwayat Pesanan", teks: "Catat setiap orderan lengkap dengan status & untungnya." },
  { ikon: Wallet, judul: "Keuangan", teks: "Uang masuk, uang keluar, dan saldo kas selalu jelas." },
  { ikon: Bell, judul: "Pengingat", teks: "Jadwal kirim & tagihan nggak ada yang kelupaan." },
  { ikon: NotebookPen, judul: "Catatan", teks: "Ide produk & supplier, rapi seperti papan Pinterest." },
];

function Beranda() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
            <Heart className="size-4 fill-current" />
          </span>
          <span className="font-display text-2xl italic font-medium">orderanjiao</span>
        </div>
        <Button variant="outline" asChild><Link to="/auth">Masuk</Link></Button>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-6 lg:grid-cols-2">
        <div className="animate-rise">
          <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">Buku orderan pribadimu ♡</span>
          <h1 className="mt-5 text-5xl font-medium italic leading-[1.05] sm:text-6xl">
            Rekap orderan, <span className="text-primary">secantik</span> jualanmu.
          </h1>
          <p className="mt-5 max-w-md text-muted-foreground">
            Satu tempat tenang untuk mencatat pesanan, memantau keuntungan, mengatur uang, dan menyimpan ide-ide kecilmu.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild><Link to="/dashboard">Mulai mencatat</Link></Button>
            <Button size="lg" variant="soft" asChild><Link to="/auth">Masuk akun</Link></Button>
          </div>
        </div>
        <div className="relative animate-rise">
          <div className="overflow-hidden rounded-[2.5rem] border-8 border-card shadow-card">
            <img src={ilustrasi} alt="Ilustrasi bunga pastel, buku catatan berpita, dan kado" width={1280} height={896} className="h-full w-full object-cover" />
          </div>
          <div className="absolute -bottom-6 -left-4 rounded-3xl bg-card p-4 shadow-card animate-float-soft">
            <p className="text-xs font-semibold text-muted-foreground">Pesanan baru</p>
            <p className="font-display text-xl italic text-primary">tercatat rapi ♡</p>
          </div>
        </div>
      </main>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-24 sm:grid-cols-2 lg:grid-cols-4">
        {fitur.map((f) => (
          <div key={f.judul} className="card-cute p-6">
            <div className="grid size-11 place-items-center rounded-2xl bg-lavender text-lavender-foreground"><f.ikon className="size-5" /></div>
            <h2 className="mt-4 text-xl italic">{f.judul}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{f.teks}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

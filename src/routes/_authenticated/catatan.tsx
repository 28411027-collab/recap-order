import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { NotebookPen, Pin, PinOff, Plus, Search, Trash2 } from "lucide-react";
import { cva } from "class-variance-authority";

import { Kosong } from "@/components/orderan/kosong";
import { KonfirmasiHapus } from "@/components/orderan/konfirmasi-hapus";
import { PageHeader } from "@/components/orderan/page-header";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { catatanQuery, useHapus, useSimpan, WARNA_CATATAN, type Catatan, type CatatanBaru } from "@/lib/data";
import { formatTanggal } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/catatan")({
  head: () => ({
    meta: [
      { title: "Catatan — orderanjiao" },
      { name: "description", content: "Simpan ide produk, daftar supplier, dan catatan jualan ala papan Pinterest." },
      { property: "og:title", content: "Catatan — orderanjiao" },
      { property: "og:description", content: "Simpan ide produk, daftar supplier, dan catatan jualan." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catatanQuery),
  component: HalamanCatatan,
});

const warnaKartu = cva("", {
  variants: {
    warna: {
      pink: "bg-pink",
      lavender: "bg-lavender",
      krem: "bg-cream",
      putih: "bg-card",
      cokelat: "bg-cocoa-soft",
    },
  },
  defaultVariants: { warna: "pink" },
});
type Warna = "pink" | "lavender" | "krem" | "putih" | "cokelat";

function HalamanCatatan() {
  const { data: catatan } = useSuspenseQuery(catatanQuery);
  const [cari, setCari] = useState("");
  const q = cari.toLowerCase();
  const tersaring = catatan.filter((c) => !q || c.judul.toLowerCase().includes(q) || c.isi.toLowerCase().includes(q));

  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        judul="Catatan"
        deskripsi="Ide produk, supplier favorit, atau curhat jualan — simpan di sini."
        ikon={<NotebookPen className="size-5" />}
        aksi={<FormCatatan pemicu={<Button><Plus /> Catatan Baru</Button>} />}
      />

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari catatan…" className="pl-10" />
      </div>

      {tersaring.length === 0 ? (
        <Kosong
          ikon={<NotebookPen className="size-6" />}
          judul={catatan.length === 0 ? "Belum ada catatan" : "Catatan tidak ditemukan"}
          deskripsi={catatan.length === 0 ? "Tulis ide atau hal penting pertamamu." : undefined}
          aksi={catatan.length === 0 ? <FormCatatan pemicu={<Button><Plus /> Tulis Catatan</Button>} /> : undefined}
        />
      ) : (
        <div className="masonry columns-1 sm:columns-2 xl:columns-3">
          {tersaring.map((c) => <KartuCatatan key={c.id} c={c} />)}
        </div>
      )}
    </div>
  );
}

function KartuCatatan({ c }: { c: Catatan }) {
  const sematkan = useSimpan<CatatanBaru>("catatan", c.disematkan ? "Sematan dilepas" : "Catatan disematkan ♡");
  const hapus = useHapus("catatan", "Catatan dihapus");
  return (
    <div className={cn("group relative rounded-3xl border p-5 shadow-card transition-transform hover:-translate-y-1 animate-rise", warnaKartu({ warna: c.warna as Warna }))}>
      <FormCatatan
        catatan={c}
        pemicu={
          <button className="block w-full text-left">
            {c.judul && <h3 className="pr-16 text-xl italic leading-snug">{c.judul}</h3>}
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">{c.isi}</p>
            <p className="mt-4 text-[11px] font-semibold text-muted-foreground">{formatTanggal(c.diperbarui_pada, "d MMM yyyy · HH:mm")}</p>
          </button>
        }
      />
      <div className="absolute right-3 top-3 flex gap-0.5">
        <Button
          size="icon"
          variant="ghost"
          className={cn("size-8", c.disematkan ? "text-accent-foreground" : "text-muted-foreground opacity-0 group-hover:opacity-100 focus:opacity-100")}
          aria-label={c.disematkan ? "Lepas sematan" : "Sematkan"}
          onClick={() => sematkan.mutate({ id: c.id, disematkan: !c.disematkan } as CatatanBaru)}
        >
          {c.disematkan ? <Pin className="fill-current" /> : <PinOff />}
        </Button>
        <KonfirmasiHapus
          judul="Hapus catatan ini?"
          onHapus={() => hapus.mutate(c.id)}
          pemicu={<Button size="icon" variant="ghost" className="size-8 text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100 focus:opacity-100" aria-label="Hapus catatan"><Trash2 /></Button>}
        />
      </div>
    </div>
  );
}

function FormCatatan({ pemicu, catatan }: { pemicu: ReactNode; catatan?: Catatan }) {
  const [buka, setBuka] = useState(false);
  const [judul, setJudul] = useState("");
  const [isi, setIsi] = useState("");
  const [warna, setWarna] = useState<Warna>("pink");
  const simpan = useSimpan<CatatanBaru>("catatan", catatan ? "Catatan diperbarui ♡" : "Catatan tersimpan ♡");

  useEffect(() => {
    if (!buka) return;
    setJudul(catatan?.judul ?? "");
    setIsi(catatan?.isi ?? "");
    setWarna((catatan?.warna as Warna) ?? "pink");
  }, [buka, catatan]);

  function kirim(e: FormEvent) {
    e.preventDefault();
    simpan.mutate(
      { ...(catatan ? { id: catatan.id } : {}), judul: judul.trim(), isi: isi.trim(), warna },
      { onSuccess: () => setBuka(false) },
    );
  }

  return (
    <Dialog open={buka} onOpenChange={setBuka}>
      <DialogTrigger asChild>{pemicu}</DialogTrigger>
      <DialogContent className={cn("transition-colors", warnaKartu({ warna }))}>
        <DialogHeader>
          <DialogTitle className="font-display text-2xl italic font-medium">{catatan ? "Ubah Catatan" : "Catatan Baru"}</DialogTitle>
          <DialogDescription>Tulis apa saja yang ingin kamu simpan.</DialogDescription>
        </DialogHeader>
        <form onSubmit={kirim} className="grid gap-4">
          <Input value={judul} onChange={(e) => setJudul(e.target.value)} placeholder="Judul" className="font-display text-lg italic" />
          <Textarea required rows={7} value={isi} onChange={(e) => setIsi(e.target.value)} placeholder="Tulis catatanmu di sini…" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Warna</span>
            {WARNA_CATATAN.map((w) => (
              <button
                type="button"
                key={w.nilai}
                aria-label={w.label}
                onClick={() => setWarna(w.nilai)}
                className={cn("size-7 rounded-full border-2 transition-transform", warnaKartu({ warna: w.nilai }), warna === w.nilai ? "scale-110 border-primary" : "border-border")}
              />
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setBuka(false)}>Batal</Button>
            <Button type="submit" disabled={simpan.isPending}>{simpan.isPending ? "Menyimpan…" : "Simpan"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

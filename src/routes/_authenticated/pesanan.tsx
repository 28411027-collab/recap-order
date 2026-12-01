import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Pencil, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";

import { FormPesanan } from "@/components/orderan/form-pesanan";
import { Kosong } from "@/components/orderan/kosong";
import { KonfirmasiHapus } from "@/components/orderan/konfirmasi-hapus";
import { PageHeader } from "@/components/orderan/page-header";
import { StatusPembayaran, StatusPesanan } from "@/components/orderan/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { pesananQuery, STATUS_PESANAN, useHapus, useSimpan, type PesananBaru } from "@/lib/data";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { keuntunganPesanan, ringkasanPesanan, totalTagihan } from "@/lib/hitung";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/pesanan")({
  head: () => ({
    meta: [
      { title: "Riwayat Pesanan — orderanjiao" },
      { name: "description", content: "Semua pesanan yang dicatat manual, lengkap dengan status dan keuntungan." },
      { property: "og:title", content: "Riwayat Pesanan — orderanjiao" },
      { property: "og:description", content: "Semua pesanan yang dicatat manual, lengkap dengan status dan keuntungan." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pesananQuery),
  component: RiwayatPesanan,
});

function RiwayatPesanan() {
  const { data: pesanan } = useSuspenseQuery(pesananQuery);
  const [cari, setCari] = useState("");
  const [status, setStatus] = useState<string>("semua");
  const [bulan, setBulan] = useState<string>("semua");
  const hapus = useHapus("pesanan", "Pesanan dihapus");
  const ubahStatus = useSimpan<PesananBaru>("pesanan", "Status diperbarui");

  const daftarBulan = useMemo(() => {
    const set = new Set(pesanan.map((p) => p.tanggal_pesanan.slice(0, 7)));
    return [...set].sort().reverse();
  }, [pesanan]);

  const tersaring = pesanan.filter((p) => {
    const q = cari.toLowerCase();
    const cocokCari = !q || [p.nama_pelanggan, p.nama_produk, p.kontak_pelanggan ?? ""].some((v) => v.toLowerCase().includes(q));
    const cocokStatus = status === "semua" || p.status_pesanan === status;
    const cocokBulan = bulan === "semua" || p.tanggal_pesanan.startsWith(bulan);
    return cocokCari && cocokStatus && cocokBulan;
  });
  const r = ringkasanPesanan(tersaring);

  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        judul="Riwayat Pesanan"
        deskripsi="Semua orderan yang kamu catat, rapi di satu tempat."
        ikon={<ShoppingBag className="size-5" />}
        aksi={<FormPesanan pemicu={<Button><Plus /> Pesanan Baru</Button>} />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Pesanan", v: String(r.jumlahPesanan) },
          { l: "Omzet", v: formatRupiah(r.omzet) },
          { l: "Modal", v: formatRupiah(r.modal) },
          { l: "Keuntungan", v: formatRupiah(r.keuntungan) },
        ].map((x, i) => (
          <div key={x.l} className={cn("rounded-2xl p-4", i === 3 ? "bg-gradient-primary text-primary-foreground shadow-glow" : "bg-card border shadow-card")}>
            <p className={cn("text-xs font-semibold", i === 3 ? "opacity-90" : "text-muted-foreground")}>{x.l}</p>
            <p className="mt-1 font-display text-xl font-semibold">{x.v}</p>
          </div>
        ))}
      </div>

      <div className="card-cute p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari nama pelanggan atau produk…" className="pl-10" />
          </div>
          <Select value={bulan} onValueChange={setBulan}>
            <SelectTrigger className="md:w-48"><SelectValue placeholder="Bulan" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua bulan</SelectItem>
              {daftarBulan.map((b) => (
                <SelectItem key={b} value={b}>{formatTanggal(format(parseISO(b + "-01"), "yyyy-MM-dd"), "MMMM yyyy")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[{ nilai: "semua", label: "Semua" }, ...STATUS_PESANAN].map((s) => (
            <button
              key={s.nilai}
              onClick={() => setStatus(s.nilai)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                status === s.nilai ? "border-transparent bg-primary text-primary-foreground shadow-glow" : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {tersaring.length === 0 ? (
        <Kosong
          ikon={<ShoppingBag className="size-6" />}
          judul={pesanan.length === 0 ? "Belum ada pesanan" : "Tidak ada yang cocok"}
          deskripsi={pesanan.length === 0 ? "Catat pesanan pertamamu dan pantau keuntungannya di sini." : "Coba ubah kata kunci atau filter status."}
          aksi={pesanan.length === 0 ? <FormPesanan pemicu={<Button><Plus /> Catat Pesanan</Button>} /> : undefined}
        />
      ) : (
        <div className="grid gap-3">
          {tersaring.map((p) => (
            <article key={p.id} className="card-cute p-4 sm:p-5 transition-transform hover:-translate-y-0.5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex flex-1 items-start gap-3 min-w-0">
                  <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-lavender font-display text-lg italic text-lavender-foreground">
                    {p.nama_pelanggan.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-sans text-base font-bold">{p.nama_pelanggan}</h3>
                      {p.kontak_pelanggan && <span className="text-xs text-muted-foreground">{p.kontak_pelanggan}</span>}
                    </div>
                    <p className="truncate text-sm text-muted-foreground">{p.nama_produk} × {p.jumlah} · {formatTanggal(p.tanggal_pesanan)}</p>
                    {p.catatan && <p className="mt-1 text-xs italic text-muted-foreground">“{p.catatan}”</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 md:flex md:items-center md:gap-6">
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground">Total</p>
                    <p className="font-semibold">{formatRupiah(totalTagihan(p))}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground">Untung</p>
                    <p className="font-semibold text-accent-foreground">{formatRupiah(keuntunganPesanan(p))}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:w-[300px] md:justify-end">
                  <Select value={p.status_pesanan} onValueChange={(v) => ubahStatus.mutate({ id: p.id, status_pesanan: v } as PesananBaru)}>
                    <SelectTrigger className="h-8 w-auto gap-2 rounded-full border-none bg-transparent px-0 shadow-none focus:ring-0">
                      <StatusPesanan status={p.status_pesanan} />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_PESANAN.map((s) => <SelectItem key={s.nilai} value={s.nilai}>{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <button
                    onClick={() => ubahStatus.mutate({ id: p.id, status_pembayaran: p.status_pembayaran === "lunas" ? "belum_lunas" : "lunas" } as PesananBaru)}
                    title="Klik untuk ganti status pembayaran"
                  >
                    <StatusPembayaran status={p.status_pembayaran} />
                  </button>
                  <FormPesanan pesanan={p} pemicu={<Button size="icon" variant="ghost" aria-label="Ubah pesanan"><Pencil /></Button>} />
                  <KonfirmasiHapus
                    judul="Hapus pesanan ini?"
                    deskripsi={`Pesanan ${p.nama_pelanggan} (${p.nama_produk}) akan dihapus permanen.`}
                    onHapus={() => hapus.mutate(p.id)}
                    pemicu={<Button size="icon" variant="ghost" aria-label="Hapus pesanan" className="text-muted-foreground hover:text-destructive"><Trash2 /></Button>}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

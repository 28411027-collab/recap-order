import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { format, isSameMonth, parseISO, startOfMonth, subMonths } from "date-fns";
import { id } from "date-fns/locale";
import { ArrowDownLeft, ArrowUpRight, Pencil, PiggyBank, Plus, Trash2, TrendingUp, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Kolom } from "@/components/orderan/form-pesanan";
import { Kosong } from "@/components/orderan/kosong";
import { KonfirmasiHapus } from "@/components/orderan/konfirmasi-hapus";
import { PageHeader } from "@/components/orderan/page-header";
import { StatCard } from "@/components/orderan/stat-card";
import { Pil } from "@/components/orderan/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { KATEGORI_KEUANGAN, pesananQuery, transaksiQuery, useHapus, useSimpan, type Transaksi, type TransaksiBaru } from "@/lib/data";
import { formatRupiah, formatTanggal, hariIniISO } from "@/lib/format";
import { ringkasanKeuangan, ringkasanPesanan } from "@/lib/hitung";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/keuangan")({
  head: () => ({
    meta: [
      { title: "Keuangan — orderanjiao" },
      { name: "description", content: "Catat pemasukan dan pengeluaran, pantau saldo kas jualanmu." },
      { property: "og:title", content: "Keuangan — orderanjiao" },
      { property: "og:description", content: "Catat pemasukan dan pengeluaran, pantau saldo kas jualanmu." },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(transaksiQuery),
      context.queryClient.ensureQueryData(pesananQuery),
    ]),
  component: Keuangan,
});

function Keuangan() {
  const { data: transaksi } = useSuspenseQuery(transaksiQuery);
  const { data: pesanan } = useSuspenseQuery(pesananQuery);
  const [jenis, setJenis] = useState<"semua" | "pemasukan" | "pengeluaran">("semua");
  const hapus = useHapus("transaksi_keuangan", "Transaksi dihapus");

  const sekarang = new Date();
  const kas = ringkasanKeuangan(transaksi);
  const kasBulanIni = ringkasanKeuangan(transaksi.filter((t) => isSameMonth(parseISO(t.tanggal), sekarang)));
  const untungBulanIni = ringkasanPesanan(pesanan.filter((p) => isSameMonth(parseISO(p.tanggal_pesanan), sekarang))).keuntungan;

  const grafik = Array.from({ length: 6 }, (_, i) => {
    const bulan = startOfMonth(subMonths(sekarang, 5 - i));
    const r = ringkasanKeuangan(transaksi.filter((t) => isSameMonth(parseISO(t.tanggal), bulan)));
    return { bulan: format(bulan, "MMM", { locale: id }), ...r };
  });

  const tersaring = transaksi.filter((t) => jenis === "semua" || t.jenis === jenis);

  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        judul="Keuangan"
        deskripsi="Catat uang masuk dan keluar supaya kas jualan tetap sehat."
        ikon={<Wallet className="size-5" />}
        aksi={
          <>
            <FormTransaksi jenisAwal="pengeluaran" pemicu={<Button variant="lavender"><ArrowUpRight /> Pengeluaran</Button>} />
            <FormTransaksi jenisAwal="pemasukan" pemicu={<Button><Plus /> Pemasukan</Button>} />
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Saldo kas" nilai={formatRupiah(kas.saldo)} keterangan="Semua pemasukan − pengeluaran" ikon={<PiggyBank className="size-5" />} warna="pink" />
        <StatCard label="Pemasukan bulan ini" nilai={formatRupiah(kasBulanIni.pemasukan)} ikon={<ArrowDownLeft className="size-5" />} warna="sage" />
        <StatCard label="Pengeluaran bulan ini" nilai={formatRupiah(kasBulanIni.pengeluaran)} ikon={<ArrowUpRight className="size-5" />} warna="lavender" />
        <StatCard label="Untung pesanan bulan ini" nilai={formatRupiah(untungBulanIni)} keterangan="Dari riwayat pesanan" ikon={<TrendingUp className="size-5" />} warna="cream" />
      </section>

      <section className="card-cute p-6">
        <h2 className="text-xl italic">Arus kas 6 bulan terakhir</h2>
        <div className="mt-4 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={grafik} barGap={6} margin={{ left: 0, right: 8, top: 10 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 6" />
              <XAxis dataKey="bulan" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} width={56} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickFormatter={(v) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}jt` : v >= 1000 ? `${Math.round(v / 1000)}rb` : String(v))} />
              <Tooltip
                cursor={{ fill: "var(--accent)", opacity: 0.5 }}
                formatter={(v: number, n: string) => [formatRupiah(v), n === "pemasukan" ? "Pemasukan" : "Pengeluaran"]}
                contentStyle={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--card)" }}
              />
              <Bar dataKey="pemasukan" fill="var(--chart-1)" radius={[10, 10, 4, 4]} maxBarSize={28} />
              <Bar dataKey="pengeluaran" fill="var(--chart-2)" radius={[10, 10, 4, 4]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl italic">Riwayat transaksi</h2>
          <div className="flex gap-1 rounded-full border bg-card p-1">
            {(["semua", "pemasukan", "pengeluaran"] as const).map((j) => (
              <button
                key={j}
                onClick={() => setJenis(j)}
                className={cn("rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors", jenis === j ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {j}
              </button>
            ))}
          </div>
        </div>

        {tersaring.length === 0 ? (
          <Kosong ikon={<Wallet className="size-6" />} judul="Belum ada transaksi" deskripsi="Mulai catat pemasukan atau pengeluaran pertamamu." />
        ) : (
          <div className="card-cute divide-y overflow-hidden">
            {tersaring.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <div className={cn("grid size-10 place-items-center rounded-2xl", t.jenis === "pemasukan" ? "bg-sage text-sage-foreground" : "bg-pink text-pink-foreground")}>
                  {t.jenis === "pemasukan" ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{t.keterangan || t.kategori}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <Pil nada={t.jenis as "pemasukan" | "pengeluaran"}>{t.kategori}</Pil>
                    {formatTanggal(t.tanggal)}
                  </div>
                </div>
                <p className={cn("font-display text-lg font-semibold", t.jenis === "pemasukan" ? "text-sage-foreground" : "text-pink-foreground")}>
                  {t.jenis === "pemasukan" ? "+" : "−"} {formatRupiah(t.nominal)}
                </p>
                <div className="flex">
                  <FormTransaksi transaksi={t} jenisAwal={t.jenis as "pemasukan"} pemicu={<Button size="icon" variant="ghost" aria-label="Ubah transaksi"><Pencil /></Button>} />
                  <KonfirmasiHapus
                    judul="Hapus transaksi ini?"
                    onHapus={() => hapus.mutate(t.id)}
                    pemicu={<Button size="icon" variant="ghost" aria-label="Hapus transaksi" className="text-muted-foreground hover:text-destructive"><Trash2 /></Button>}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function FormTransaksi({
  pemicu,
  transaksi,
  jenisAwal,
}: {
  pemicu: ReactNode;
  transaksi?: Transaksi;
  jenisAwal: "pemasukan" | "pengeluaran";
}) {
  const [buka, setBuka] = useState(false);
  const [jenis, setJenis] = useState<"pemasukan" | "pengeluaran">(jenisAwal);
  const [kategori, setKategori] = useState<string>("");
  const [nominal, setNominal] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [tanggal, setTanggal] = useState(hariIniISO());
  const simpan = useSimpan<TransaksiBaru>("transaksi_keuangan", transaksi ? "Transaksi diperbarui ♡" : "Transaksi tersimpan ♡");

  useEffect(() => {
    if (!buka) return;
    const j = (transaksi?.jenis as "pemasukan" | "pengeluaran") ?? jenisAwal;
    setJenis(j);
    setKategori(transaksi?.kategori ?? KATEGORI_KEUANGAN[j][0]);
    setNominal(transaksi ? String(transaksi.nominal) : "");
    setKeterangan(transaksi?.keterangan ?? "");
    setTanggal(transaksi?.tanggal ?? hariIniISO());
  }, [buka, transaksi, jenisAwal]);

  function kirim(e: FormEvent) {
    e.preventDefault();
    simpan.mutate(
      {
        ...(transaksi ? { id: transaksi.id } : {}),
        jenis,
        kategori,
        nominal: Number(nominal) || 0,
        keterangan: keterangan.trim() || null,
        tanggal,
      },
      { onSuccess: () => setBuka(false) },
    );
  }

  return (
    <Dialog open={buka} onOpenChange={setBuka}>
      <DialogTrigger asChild>{pemicu}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display text-2xl italic font-medium">{transaksi ? "Ubah Transaksi" : "Catat Transaksi"}</DialogTitle>
          <DialogDescription>Uang masuk atau keluar, semua tercatat rapi.</DialogDescription>
        </DialogHeader>
        <form onSubmit={kirim} className="grid gap-4">
          <div className="grid grid-cols-2 gap-2 rounded-full bg-muted p-1">
            {(["pemasukan", "pengeluaran"] as const).map((j) => (
              <button
                type="button"
                key={j}
                onClick={() => { setJenis(j); setKategori(KATEGORI_KEUANGAN[j][0]); }}
                className={cn("rounded-full py-2 text-sm font-semibold capitalize transition-colors", jenis === j ? "bg-card text-foreground shadow-card" : "text-muted-foreground")}
              >
                {j}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Kolom label="Nominal">
              <Input type="number" min={0} required value={nominal} onChange={(e) => setNominal(e.target.value)} placeholder="0" />
            </Kolom>
            <Kolom label="Tanggal">
              <Input type="date" required value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
            </Kolom>
            <Kolom label="Kategori" className="sm:col-span-2">
              <Select value={kategori} onValueChange={setKategori}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {KATEGORI_KEUANGAN[jenis].map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                </SelectContent>
              </Select>
            </Kolom>
            <Kolom label="Keterangan (opsional)" className="sm:col-span-2">
              <Input value={keterangan} onChange={(e) => setKeterangan(e.target.value)} placeholder="cth. beli pita satin 5 roll" />
            </Kolom>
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

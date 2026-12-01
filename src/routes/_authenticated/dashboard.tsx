
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  endOfWeek,
  subMonths,
} from "date-fns";
import { id } from "date-fns/locale";
import {
  ArrowRight,
  Coins,
  PiggyBank,
  Plus,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ilustrasi from "@/assets/ilustrasi-sambutan.jpg";
import { FormPesanan } from "@/components/orderan/form-pesanan";
import { StatCard } from "@/components/orderan/stat-card";
import { Pil, StatusPesanan } from "@/components/orderan/status-badge";
import { Button } from "@/components/ui/button";
import {
  pesananQuery,
  STATUS_PESANAN,
  transaksiQuery,
} from "@/lib/data";
import { formatRupiah, formatTanggal, sapaan } from "@/lib/format";
import {
  ringkasanKeuangan,
  ringkasanPesanan,
  totalTagihan,
} from "@/lib/hitung";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — recap my order" },
      {
        name: "description",
        content:
          "Ringkasan pesanan, keuntungan, dan keuangan bulan ini di orderanjiao.",
      },
      { property: "og:title", content: "Dashboard — recap my order" },
      {
        property: "og:description",
        content: "Ringkasan pesanan, keuntungan, dan keuangan bulan ini.",
      },
    ],
  }),

  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(pesananQuery),
      context.queryClient.ensureQueryData(transaksiQuery),
    ]),

  component: Dashboard,
});

function Dashboard() {
  const { data: pesanan } = useSuspenseQuery(pesananQuery);
  const { data: transaksi } = useSuspenseQuery(transaksiQuery);

  const sekarang = new Date();

  // Filter periode katalog
  const [periodeKatalog, setPeriodeKatalog] = useState<
    "minggu" | "bulan" | "semua"
  >("minggu");

  const awalMinggu = startOfWeek(sekarang, {
    weekStartsOn: 1,
  });

  const akhirMinggu = endOfWeek(sekarang, {
    weekStartsOn: 1,
  });

  // Ringkasan pesanan bulan ini
  const pesananBulanIni = pesanan.filter((p) =>
    isSameMonth(parseISO(p.tanggal_pesanan), sekarang)
  );

  const bulanIni = ringkasanPesanan(pesananBulanIni);
  const kas = ringkasanKeuangan(transaksi);

  // Grafik keuntungan enam bulan terakhir
  const grafik = Array.from({ length: 6 }, (_, i) => {
    const bulan = startOfMonth(subMonths(sekarang, 5 - i));

    const r = ringkasanPesanan(
      pesanan.filter((p) =>
        isSameMonth(parseISO(p.tanggal_pesanan), bulan)
      )
    );

    return {
      bulan: format(bulan, "MMM", { locale: id }),
      keuntungan: r.keuntungan,
      omzet: r.omzet,
    };
  });

  // Menghitung jumlah pesanan berdasarkan status
  const hitungStatus = STATUS_PESANAN.map((s) => ({
    ...s,
    jumlah: pesanan.filter((p) => p.status_pesanan === s.nilai).length,
  }));

  // Lima pesanan terbaru
  const terbaru = pesanan.slice(0, 5);

  // Katalog paling sering dipesan
  // Satu pesanan dihitung satu kali, tanpa melihat jumlah produknya.
  const katalogTerlaris = pesanan
    .filter((p) => {
      if (p.status_pesanan === "dibatalkan") return false;

      if (periodeKatalog === "semua") return true;

      const tanggal = parseISO(p.tanggal_pesanan);

      if (periodeKatalog === "minggu") {
        return tanggal >= awalMinggu && tanggal <= akhirMinggu;
      }

      return isSameMonth(tanggal, sekarang);
    })
    .reduce<
      {
        katalog: string;
        jumlahPesanan: number;
      }[]
    >((hasil, p) => {
      const namaKatalog =
        p.katalog?.trim() || p.nama_produk?.trim() || "Tanpa katalog";

      const dataLama = hasil.find(
        (item) => item.katalog === namaKatalog
      );

      if (dataLama) {
        dataLama.jumlahPesanan += 1;
      } else {
        hasil.push({
          katalog: namaKatalog,
          jumlahPesanan: 1,
        });
      }

      return hasil;
    }, [])
    .sort((a, b) => b.jumlahPesanan - a.jumlahPesanan)
    .slice(0, 5);

  // Nilai tertinggi untuk ukuran progress bar
  const maksimalPesanan = Math.max(
    ...katalogTerlaris.map((item) => item.jumlahPesanan),
    1
  );

  return (
    <div className="space-y-6 pt-2">
      {/* Sambutan */}
      <section className="relative overflow-hidden rounded-[2rem] bg-blush shadow-card animate-rise">
        <div className="grid items-center md:grid-cols-[1.1fr_1fr]">
          <div className="relative z-10 p-7 sm:p-9">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card/80 px-3 py-1 text-xs font-semibold text-accent-foreground">
              <Sparkles className="size-3.5" />
              {formatTanggal(sekarang, "EEEE, d MMMM yyyy")}
            </span>

            <h1 className="mt-4 text-4xl font-medium italic leading-tight text-foreground sm:text-5xl">
              {sapaan()}, <span className="text-primary">cantik</span> ♡
            </h1>

            <p className="mt-3 max-w-md text-sm text-muted-foreground">
              Bulan ini kamu sudah mencatat{" "}
              <b className="text-foreground">
                {bulanIni.jumlahPesanan} pesanan
              </b>{" "}
              dengan keuntungan{" "}
              <b className="text-foreground">
                {formatRupiah(bulanIni.keuntungan)}
              </b>
              . Pelan-pelan, yang penting konsisten.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <FormPesanan
                pemicu={
                  <Button size="lg">
                    <Plus /> Catat Pesanan
                  </Button>
                }
              />

              <Button size="lg" variant="outline" asChild>
                <Link to="/pesanan">Lihat Riwayat</Link>
              </Button>
            </div>
          </div>

          <div className="relative hidden h-full min-h-[260px] md:block">
            <img
              src={ilustrasi}
              alt="Ilustrasi bunga pastel dan kado"
              width={1280}
              height={896}
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-cream/70 to-transparent" />
          </div>
        </div>
      </section>

      {/* Statistik */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pesanan bulan ini"
          nilai={String(bulanIni.jumlahPesanan)}
          keterangan="Tanpa pesanan dibatalkan"
          ikon={<ShoppingBag className="size-5" />}
          warna="lavender"
        />

        <StatCard
          label="Omzet bulan ini"
          nilai={formatRupiah(bulanIni.omzet)}
          keterangan="Harga jual × jumlah"
          ikon={<Coins className="size-5" />}
          warna="cream"
        />

        <StatCard
          label="Keuntungan bulan ini"
          nilai={formatRupiah(bulanIni.keuntungan)}
          keterangan="Omzet dikurangi modal"
          ikon={<TrendingUp className="size-5" />}
          warna="pink"
        />

        <StatCard
          label="Saldo kas"
          nilai={formatRupiah(kas.saldo)}
          keterangan="Dari catatan keuangan"
          ikon={<PiggyBank className="size-5" />}
          warna="sage"
        />
      </section>

      {/* Grafik Keuntungan */}
      <section className="card-cute p-6 animate-rise">
        <div>
          <h2 className="text-xl italic">
            Keuntungan 6 bulan terakhir
          </h2>
          <p className="text-xs text-muted-foreground">
            Dihitung dari semua pesanan yang tidak dibatalkan
          </p>
        </div>

        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={grafik}
              margin={{ left: 0, right: 8, top: 10 }}
            >
              <defs>
                <linearGradient
                  id="gradUntung"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.45}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0}
                  />
                </linearGradient>

                <linearGradient
                  id="gradOmzet"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="4 6"
              />

              <XAxis
                dataKey="bulan"
                tickLine={false}
                axisLine={false}
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 12,
                }}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                width={56}
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 11,
                }}
                tickFormatter={(v) =>
                  v >= 1_000_000
                    ? `${(v / 1_000_000).toFixed(1)}jt`
                    : v >= 1000
                      ? `${Math.round(v / 1000)}rb`
                      : String(v)
                }
              />

              <Tooltip
                formatter={(v: number, n: string) => [
                  formatRupiah(v),
                  n === "keuntungan" ? "Keuntungan" : "Omzet",
                ]}
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                  boxShadow: "var(--shadow-card)",
                }}
              />

              <Area
                type="monotone"
                dataKey="omzet"
                stroke="var(--chart-2)"
                strokeWidth={2}
                fill="url(#gradOmzet)"
              />

              <Area
                type="monotone"
                dataKey="keuntungan"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                fill="url(#gradUntung)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {hitungStatus.map((s) => (
            <Pil key={s.nilai} nada={s.nilai}>
              {s.label} · {s.jumlah}
            </Pil>
          ))}
        </div>
      </section>

      {/* Katalog Paling Sering Dipesan */}
      <section className="card-cute p-6 animate-rise">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl italic">
              Katalog paling sering dipesan
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Berdasarkan frekuensi pesanan akhir - akhir ini
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl bg-muted p-1">
            {[
              { nilai: "minggu", label: "Minggu ini" },
              { nilai: "bulan", label: "Bulan ini" },
              { nilai: "semua", label: "Semua" },
            ].map((opsi) => (
              <button
                key={opsi.nilai}
                type="button"
                onClick={() =>
                  setPeriodeKatalog(
                    opsi.nilai as "minggu" | "bulan" | "semua"
                  )
                }
                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                  periodeKatalog === opsi.nilai
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opsi.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {katalogTerlaris.length === 0 ? (
            <div className="rounded-2xl bg-muted/60 p-8 text-center">
              <ShoppingBag className="mx-auto mb-2 size-6 text-muted-foreground" />

              <p className="text-sm font-medium">
                Belum ada data pesanan
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Katalog yang sering dipesan akan muncul setelah kamu
                mencatat pesanan.
              </p>
            </div>
          ) : (
            katalogTerlaris.map((item, index) => (
              <div
                key={item.katalog}
                className="flex items-center gap-3"
              >
                <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-pink font-semibold text-pink-foreground">
                  {index + 1}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">
                      {item.katalog}
                    </p>

                    <p className="shrink-0 text-sm font-semibold">
                      {item.jumlahPesanan} kali dipesan
                    </p>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${
                          (item.jumlahPesanan / maksimalPesanan) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Pesanan Terbaru */}
      <section className="card-cute p-6 animate-rise">
        <div className="flex items-center justify-between">
          <h2 className="text-xl italic">Pesanan terbaru</h2>

          <Button variant="soft" size="sm" asChild>
            <Link to="/pesanan">
              Semua pesanan <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className="mt-4 divide-y">
          {terbaru.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Belum ada pesanan. Yuk catat pesanan pertamamu!
            </p>
          )}

          {terbaru.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-2xl bg-pink font-display text-lg italic text-pink-foreground">
                  {p.nama_pelanggan.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="font-semibold">{p.nama_pelanggan}</p>

                  <p className="text-xs text-muted-foreground">
                    {p.nama_produk} × {p.jumlah} ·{" "}
                    {formatTanggal(p.tanggal_pesanan)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-semibold">
                  {formatRupiah(totalTagihan(p))}
                </span>

                <StatusPesanan status={p.status_pesanan} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  Heart,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Kosong } from "@/components/orderan/kosong";
import { PageHeader } from "@/components/orderan/page-header";
import { Pil } from "@/components/orderan/status-badge";
import { pesananQuery, type Pesanan } from "@/lib/data";
import { formatTanggal } from "@/lib/format";
import { hitungTenggat } from "@/lib/pengingat-otomatis";
import { cn } from "@/lib/utils";

type InfoTenggat = NonNullable<ReturnType<typeof hitungTenggat>>;

type ItemPengingat = {
  pesanan: Pesanan;
  info: InfoTenggat;
};

export const Route = createFileRoute("/_authenticated/pengingat")({
  head: () => ({
    meta: [
      { title: "Pengingat — orderanjiao" },
      {
        name: "description",
        content: "Pengingat deadline pesanan otomatis untukmu.",
      },
      { property: "og:title", content: "Pengingat — orderanjiao" },
      {
        property: "og:description",
        content: "Pantau tenggat pesanan secara otomatis.",
      },
    ],
  }),

  loader: ({ context }) =>
    context.queryClient.ensureQueryData(pesananQuery),

  component: HalamanPengingat,
});

function HalamanPengingat() {
  const { data: pesanan } = useSuspenseQuery(pesananQuery);
  const sekarang = new Date();

  // Mengambil pesanan yang memiliki tenggat dan belum selesai/dibatalkan.
  const daftar: ItemPengingat[] = pesanan
    .map((p) => {
      const info = hitungTenggat(p, sekarang);

      if (!info) return null;

      return { pesanan: p, info };
    })
    .filter((item): item is ItemPengingat => item !== null)
    .sort((a, b) => a.info.sisaHari - b.info.sisaHari);

  const terlambat = daftar.filter(
    (item) => item.info.kategori === "terlambat"
  );

  const mendesak = daftar.filter((item) =>
    ["hari-ini", "besok", "segera"].includes(item.info.kategori)
  );

  const masihAdaWaktu = daftar.filter((item) =>
    ["santai", "dicicil"].includes(item.info.kategori)
  );

  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        judul="Little Reminders ♡"
        deskripsi="Pantau semua deadline pesananmu di sini."
        ikon={<Bell className="size-5" />}
      />

      {/* Ringkasan */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-cute p-5">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Heart className="size-4" />
            <span className="text-sm">Total pengingat</span>
          </div>
          <p className="mt-2 text-3xl font-semibold">{daftar.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Pesanan yang masih perlu dikerjakan
          </p>
        </div>

        <div className="card-cute p-5">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Sparkles className="size-4" />
            <span className="text-sm">Masih ada waktu</span>
          </div>
          <p className="mt-2 text-3xl font-semibold text-sage-foreground">
            {masihAdaWaktu.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Deadline masih beberapa hari lagi
          </p>
        </div>

        <div className="card-cute p-5">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TriangleAlert className="size-4" />
            <span className="text-sm">Perlu perhatian</span>
          </div>
          <p className="mt-2 text-3xl font-semibold text-destructive">
            {terlambat.length + mendesak.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Deadline dekat atau sudah terlewat
          </p>
        </div>
      </section>

      {daftar.length === 0 ? (
        <Kosong
          ikon={<CheckCircle2 className="size-6" />}
          judul="Yeay, belum ada deadline! ♡"
          deskripsi="Pesanan dengan tenggat pengerjaan akan otomatis muncul di sini."
        />
      ) : (
        <div className="space-y-7">
          {terlambat.length > 0 && (
            <GrupPengingat
              judul="Pesanan terlambat"
              deskripsi="Pesanan yang sudah melewati tanggal tenggat."
              daftar={terlambat}
              warna="terlambat"
            />
          )}

          {mendesak.length > 0 && (
            <GrupPengingat
              judul="Deadline sudah dekat!"
              deskripsi="Pesanan yang perlu segera diselesaikan."
              daftar={mendesak}
              warna="mendesak"
            />
          )}

          {masihAdaWaktu.length > 0 && (
            <GrupPengingat
              judul="Masih ada waktu ♡"
              deskripsi="Pesanan yang tenggatnya masih beberapa hari lagi."
              daftar={masihAdaWaktu}
              warna="santai"
            />
          )}
        </div>
      )}
    </div>
  );
}

function GrupPengingat({
  judul,
  deskripsi,
  daftar,
  warna,
}: {
  judul: string;
  deskripsi: string;
  daftar: ItemPengingat[];
  warna: "terlambat" | "mendesak" | "santai";
}) {
  return (
    <section className="space-y-3 animate-rise">
      <div>
        <h2 className="text-xl italic">{judul}</h2>
        <p className="text-xs text-muted-foreground">{deskripsi}</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {daftar.map(({ pesanan, info }) => (
          <div
            key={pesanan.id}
            className={cn(
              "card-cute space-y-3 p-5",
              warna === "terlambat" && "border-destructive/30"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {pesanan.nama_produk}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {pesanan.nama_pelanggan}
                </p>
              </div>

              <Pil
                nada={
                  warna === "terlambat"
                    ? "tinggi"
                    : warna === "mendesak"
                      ? "sedang"
                      : "rendah"
                }
              >
                {warna === "terlambat"
                  ? "Terlambat"
                  : warna === "mendesak"
                    ? "Segera"
                    : "Santai"}
              </Pil>
            </div>

            <div>
              <p
                className={cn(
                  "text-2xl font-semibold",
                  warna === "terlambat"
                    ? "text-destructive"
                    : warna === "mendesak"
                      ? "text-primary"
                      : "text-sage-foreground"
                )}
              >
                {info.label}
              </p>
              <p className="mt-1 text-sm font-medium">
                {info.judul}
              </p>
            </div>

            <div className="flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
              <CalendarClock className="size-4" />
              Tenggat:{" "}
              {formatTanggal(
                pesanan.tenggat_pengerjaan!,
                "EEEE, d MMMM yyyy"
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="size-4" />
              Status: {pesanan.status_pesanan}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

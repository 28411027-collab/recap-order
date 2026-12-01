import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { STATUS_PEMBAYARAN, STATUS_PESANAN } from "@/lib/data";

const pil = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
  {
    variants: {
      nada: {
        baru: "bg-lavender text-lavender-foreground",
        diproses: "bg-butter text-butter-foreground",
        dikirim: "bg-pink text-pink-foreground",
        selesai: "bg-sage text-sage-foreground",
        dibatalkan: "bg-muted text-muted-foreground line-through",
        lunas: "bg-sage text-sage-foreground",
        belum_lunas: "bg-cream text-cream-foreground",
        rendah: "bg-sage text-sage-foreground",
        sedang: "bg-lavender text-lavender-foreground",
        tinggi: "bg-pink text-pink-foreground",
        pemasukan: "bg-sage text-sage-foreground",
        pengeluaran: "bg-pink text-pink-foreground",
      },
    },
  },
);

type Nada = NonNullable<Parameters<typeof pil>[0]>["nada"];

export function Pil({ nada, children, className }: { nada: Nada; children: React.ReactNode; className?: string | undefined }) {
  return (
    <span className={cn(pil({ nada }), className)}>
      <span className="size-1.5 rounded-full bg-current opacity-60" aria-hidden />
      {children}
    </span>
  );
}

export function StatusPesanan({ status }: { status: string }) {
  const label = STATUS_PESANAN.find((s) => s.nilai === status)?.label ?? status;
  return <Pil nada={status as Nada}>{label}</Pil>;
}

export function StatusPembayaran({ status }: { status: string }) {
  const label = STATUS_PEMBAYARAN.find((s) => s.nilai === status)?.label ?? status;
  return <Pil nada={status as Nada}>{label}</Pil>;
}

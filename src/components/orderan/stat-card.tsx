import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const ikonVarian = cva("grid size-10 place-items-center rounded-2xl", {
  variants: {
    warna: {
      pink: "bg-pink text-pink-foreground",
      lavender: "bg-lavender text-lavender-foreground",
      cream: "bg-cream text-cream-foreground",
      sage: "bg-sage text-sage-foreground",
      cocoa: "bg-cocoa-soft text-cocoa",
    },
  },
  defaultVariants: { warna: "pink" },
});

export function StatCard({
  label,
  nilai,
  keterangan,
  ikon,
  warna,
  className,
}: {
  label: string;
  nilai: string;
  keterangan?: string | undefined;
  ikon: ReactNode;
  className?: string | undefined;
} & VariantProps<typeof ikonVarian>) {
  return (
    <div className={cn("card-cute p-5 transition-transform hover:-translate-y-0.5 animate-rise", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-muted-foreground">{label}</span>
        <div className={ikonVarian({ warna })}>{ikon}</div>
      </div>
      <div className="mt-3 font-display text-2xl font-semibold text-foreground sm:text-[1.7rem]">{nilai}</div>
      {keterangan && <p className="mt-1 text-xs text-muted-foreground">{keterangan}</p>}
    </div>
  );
}

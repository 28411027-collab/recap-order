import type { ReactNode } from "react";

export function Kosong({ ikon, judul, deskripsi, aksi }: { ikon: ReactNode; judul: string; deskripsi?: string | undefined; aksi?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed bg-card/60 px-6 py-14 text-center">
      <div className="grid size-14 place-items-center rounded-full bg-accent text-accent-foreground animate-float-soft">{ikon}</div>
      <h3 className="mt-4 text-xl italic">{judul}</h3>
      {deskripsi && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{deskripsi}</p>}
      {aksi && <div className="mt-5">{aksi}</div>}
    </div>
  );
}

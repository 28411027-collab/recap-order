import type { ReactNode } from "react";

export function PageHeader({
  judul,
  deskripsi,
  aksi,
  ikon,
}: {
  judul: string;
  deskripsi?: string | undefined;
  aksi?: ReactNode | undefined;
  ikon?: ReactNode | undefined;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-rise">
      <div className="flex items-start gap-3">
        {ikon && (
          <div className="mt-1 grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground shadow-soft">
            {ikon}
          </div>
        )}
        <div>
          <h1 className="text-3xl font-medium italic text-foreground sm:text-4xl">{judul}</h1>
          {deskripsi && <p className="mt-1 text-sm text-muted-foreground">{deskripsi}</p>}
        </div>
      </div>
      {aksi && <div className="flex flex-wrap gap-2">{aksi}</div>}
    </div>
  );
}

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Tabel = Database["public"]["Tables"];
export type Pesanan = Tabel["pesanan"]["Row"];
export type PesananBaru = Tabel["pesanan"]["Insert"];
export type Transaksi = Tabel["transaksi_keuangan"]["Row"];
export type TransaksiBaru = Tabel["transaksi_keuangan"]["Insert"];
export type Pengingat = Tabel["pengingat"]["Row"];
export type PengingatBaru = Tabel["pengingat"]["Insert"];
export type Catatan = Tabel["catatan"]["Row"];
export type CatatanBaru = Tabel["catatan"]["Insert"];

type NamaTabel = "pesanan" | "transaksi_keuangan" | "pengingat" | "catatan";

export const pesananQuery = queryOptions({
  queryKey: ["pesanan"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("pesanan")
      .select("*")
      .order("tanggal_pesanan", { ascending: false })
      .order("dibuat_pada", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const transaksiQuery = queryOptions({
  queryKey: ["transaksi_keuangan"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("transaksi_keuangan")
      .select("*")
      .order("tanggal", { ascending: false })
      .order("dibuat_pada", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const pengingatQuery = queryOptions({
  queryKey: ["pengingat"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("pengingat")
      .select("*")
      .order("waktu_pengingat", { ascending: true });
    if (error) throw error;
    return data;
  },
});

export const catatanQuery = queryOptions({
  queryKey: ["catatan"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("catatan")
      .select("*")
      .order("disematkan", { ascending: false })
      .order("diperbarui_pada", { ascending: false });
    if (error) throw error;
    return data;
  },
});

/** Simpan (tambah atau ubah) satu baris. Kirim `id` untuk mengubah. */
export function useSimpan<T extends { id?: string }>(tabel: NamaTabel, pesanSukses: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (baris: T) => {
      const { id, ...isi } = baris;
      const kueri = id
        ? supabase.from(tabel).update(isi as never).eq("id", id)
        : supabase.from(tabel).insert(isi as never);
      const { error } = await kueri;
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [tabel] });
      toast.success(pesanSukses);
    },
    onError: (e: Error) => toast.error("Gagal menyimpan", { description: e.message }),
  });
}

export function useHapus(tabel: NamaTabel, pesanSukses = "Berhasil dihapus") {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(tabel).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [tabel] });
      toast.success(pesanSukses);
    },
    onError: (e: Error) => toast.error("Gagal menghapus", { description: e.message }),
  });
}

export const STATUS_PESANAN = [
  { nilai: "baru", label: "Baru" },
  { nilai: "diproses", label: "Diproses" },
  { nilai: "dikirim", label: "Dikirim" },
  { nilai: "selesai", label: "Selesai" },
  { nilai: "dibatalkan", label: "Dibatalkan" },
] as const;

export const STATUS_PEMBAYARAN = [
  { nilai: "belum_lunas", label: "Belum Lunas" },
  { nilai: "lunas", label: "Lunas" },
] as const;

export const KATEGORI_KEUANGAN = {
  pemasukan: ["Penjualan", "Modal Masuk", "Lainnya"],
  pengeluaran: ["Belanja Bahan", "Packaging", "Ongkir", "Operasional", "Lainnya"],
} as const;

export const PRIORITAS = [
  { nilai: "rendah", label: "Santai" },
  { nilai: "sedang", label: "Sedang" },
  { nilai: "tinggi", label: "Penting" },
] as const;

export const WARNA_CATATAN = [
  { nilai: "pink", label: "Pink" },
  { nilai: "lavender", label: "Lavender" },
  { nilai: "krem", label: "Krem" },
  { nilai: "putih", label: "Putih" },
  { nilai: "cokelat", label: "Cokelat" },
] as const;
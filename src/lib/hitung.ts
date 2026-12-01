// Aturan perhitungan pesanan:
// - Harga beli dan harga modal disimpan per satuan.
// - Modal total = modal per satuan x jumlah.
// - Omzet = harga jual per satuan x jumlah.
// - Keuntungan = omzet - modal total + fee tambahan dari buyer.
// - Ongkir tidak dihitung sebagai keuntungan karena dibayar pelanggan.
// - Pesanan dibatalkan tidak masuk ringkasan.

export type PesananHitung = {
  jumlah: number;
  harga_beli?: number | null;
  harga_modal?: number | null;
  harga_jual: number;
  fee_tambahan?: number | null;
  ongkir?: number | null;
  status_pesanan: string;
};

export type TransaksiHitung = {
  jenis: string;
  nominal: number;
};

/** Mengambil modal per satuan. harga_beli menjadi sumber utama,
 * sedangkan harga_modal menjadi cadangan untuk data lama.
 */
export function modalPerSatuan(p: Pick<PesananHitung, "harga_beli" | "harga_modal">) {
  const hargaBeli = Number(p.harga_beli ?? 0);
  const hargaModalLama = Number(p.harga_modal ?? 0);
  return hargaBeli > 0 ? hargaBeli : hargaModalLama;
}

export function keuntunganPesanan(
  p: Pick<PesananHitung, "jumlah" | "harga_beli" | "harga_modal" | "harga_jual" | "fee_tambahan">
) {
  const omzet = Number(p.harga_jual) * Number(p.jumlah);
  const modal = modalPerSatuan(p) * Number(p.jumlah);
  const feeTambahan = Number(p.fee_tambahan ?? 0);
  return omzet - modal + feeTambahan;
}

export function totalTagihan(
  p: Pick<PesananHitung, "jumlah" | "harga_jual" | "ongkir">
) {
  return Number(p.harga_jual) * Number(p.jumlah) + Number(p.ongkir ?? 0);
}

export function ringkasanPesanan(daftar: PesananHitung[]) {
  const aktif = daftar.filter((p) => p.status_pesanan !== "dibatalkan");

  const omzet = aktif.reduce(
    (total, p) => total + Number(p.harga_jual) * Number(p.jumlah),
    0
  );

  const modal = aktif.reduce(
    (total, p) => total + modalPerSatuan(p) * Number(p.jumlah),
    0
  );

  const feeTambahan = aktif.reduce(
    (total, p) => total + Number(p.fee_tambahan ?? 0),
    0
  );

  return {
    jumlahPesanan: aktif.length,
    omzet,
    modal,
    keuntungan: omzet - modal + feeTambahan,
  };
}

export function ringkasanKeuangan(daftar: TransaksiHitung[]) {
  const pemasukan = daftar
    .filter((t) => t.jenis === "pemasukan")
    .reduce((total, t) => total + Number(t.nominal), 0);

  const pengeluaran = daftar
    .filter((t) => t.jenis === "pengeluaran")
    .reduce((total, t) => total + Number(t.nominal), 0);

  return { pemasukan, pengeluaran, saldo: pemasukan - pengeluaran };
}

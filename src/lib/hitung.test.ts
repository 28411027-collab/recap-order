import { describe, expect, it } from "vitest";
import { keuntunganPesanan, ringkasanKeuangan, ringkasanPesanan, totalTagihan } from "./hitung";

describe("perhitungan orderan", () => {
  it("keuntungan = (harga jual - harga modal) x jumlah, tanpa ongkir", () => {
    expect(keuntunganPesanan({ jumlah: 3, harga_modal: 20000, harga_jual: 35000 })).toBe(45000);
  });

  it("total tagihan = harga jual x jumlah + ongkir", () => {
    expect(totalTagihan({ jumlah: 2, harga_jual: 50000, ongkir: 12000 })).toBe(112000);
  });

  it("pesanan dibatalkan tidak dihitung di ringkasan", () => {
    const r = ringkasanPesanan([
      { jumlah: 1, harga_modal: 10000, harga_jual: 25000, ongkir: 0, status_pesanan: "selesai" },
      { jumlah: 5, harga_modal: 10000, harga_jual: 25000, ongkir: 0, status_pesanan: "dibatalkan" },
    ]);
    expect(r).toEqual({ jumlahPesanan: 1, omzet: 25000, modal: 10000, keuntungan: 15000 });
  });

  it("saldo = pemasukan - pengeluaran", () => {
    expect(
      ringkasanKeuangan([
        { jenis: "pemasukan", nominal: 500000 },
        { jenis: "pengeluaran", nominal: 120000 },
        { jenis: "pengeluaran", nominal: 30000 },
      ]),
    ).toEqual({ pemasukan: 500000, pengeluaran: 150000, saldo: 350000 });
  });
});

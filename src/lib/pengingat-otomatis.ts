
import { differenceInCalendarDays, parseISO, startOfDay } from "date-fns";

export type DataTenggat = {
  tenggat_pengerjaan: string | null;
  status_pesanan: string;
};

export function hitungTenggat(pesanan: DataTenggat, sekarang = new Date()) {
  if (!pesanan.tenggat_pengerjaan) return null;

  if (
    pesanan.status_pesanan === "selesai" ||
    pesanan.status_pesanan === "dibatalkan"
  ) {
    return null;
  }

  const tanggalTenggat = parseISO(pesanan.tenggat_pengerjaan);
  const sisaHari = differenceInCalendarDays(
    tanggalTenggat,
    startOfDay(sekarang)
  );

  if (sisaHari < 0) {
    const terlambat = Math.abs(sisaHari);

    return {
      sisaHari,
      label: `Terlambat ${terlambat} hari`,
      judul: "Ups, sudah melewati tenggat ૮ ◞ ﻌ ◟ ა",
      kategori: "terlambat" as const,
    };
  }

  if (sisaHari === 0) {
    return {
      sisaHari,
      label: "Deadline hari ini",
      judul: "Hari ini waktunya! (੭˃ᴗ˂)੭ ",
      kategori: "hari-ini" as const,
    };
  }

  if (sisaHari === 1) {
    return {
      sisaHari,
      label: "Besok deadline",
      judul: "Besok sudah tenggat nih! (˶˃ ᵕ ˂˶)",
      kategori: "besok" as const,
    };
  }

  if (sisaHari <= 3) {
    return {
      sisaHari,
      label: `Sisa ${sisaHari} hari lagi`,
      judul: "Bentar lagi deadline! >ᴗ<",
      kategori: "segera" as const,
    };
  }

  if (sisaHari <= 6) {
    return {
      sisaHari,
      label: `Sisa ${sisaHari} hari lagi`,
      judul: "Yuk mulai dicicil! <𝟑 .ᐟ",
      kategori: "dicicil" as const,
    };
  }

  return {
    sisaHari,
    label: `Sisa ${sisaHari} hari lagi`,
    judul: "Masih santai kok! ᶻ 𝗓 𐰁 .ᐟ",
    kategori: "santai" as const,
  };
}

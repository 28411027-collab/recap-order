import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(nilai: number) {
  return rupiah.format(Number(nilai) || 0);
}

export function formatTanggal(tanggal: string | Date, pola = "d MMM yyyy") {
  const d = typeof tanggal === "string" ? parseISO(tanggal) : tanggal;
  return format(d, pola, { locale: id });
}

export function hariIniISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function sapaan() {
  const jam = new Date().getHours();
  if (jam < 11) return "Selamat pagi";
  if (jam < 15) return "Selamat siang";
  if (jam < 19) return "Selamat sore";
  return "Selamat malam";
}

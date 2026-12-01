import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import {
  STATUS_PEMBAYARAN,
  STATUS_PESANAN,
  useSimpan,
  type Pesanan,
  type PesananBaru,
} from "@/lib/data";

import { formatRupiah, hariIniISO } from "@/lib/format";

/* Edit daftar ini kapan saja untuk menambah / mengubah pilihan */
const OPSI_PLATFORM = [
  "Instagram",
  "TikTok",
  "YouTube",
  "Facebook",
  "X (Twitter)",
  "Telegram",
  "WhatsApp",
  "Shopee",
];

const OPSI_KATALOG = [
  "Netflix Premium",
  "Spotify Premium",
  "YouTube Premium",
  "Canva Pro",
  "CapCut Pro",
  "ChatGPT Plus",
  "Followers Instagram",
  "Like Instagram",
  "Komentar Instagram",
  "Views Instagram",
  "Followers TikTok",
  "Like TikTok",
  "Komentar TikTok",
  "Views TikTok",
  "Subscribers YouTube",
  "Views YouTube",
  "Like Facebook",
];

const OPSI_SATUAN = [
  { nilai: "1", label: "Per 1" },
  { nilai: "100", label: "Per 100" },
  { nilai: "1000", label: "Per 1.000" },
] as const;

const LAINNYA = "__lainnya__";

type Isian = {
  akun_pelanggan: string;
  platform: string;
  tanggal_pesanan: string;
  tanggal_kedaluwarsa: string;
  tenggat_pengerjaan: string;
  katalog: string;
  jumlah: string;
  keterangan: string;
  tangan_pertama: string;
  fee_tambahan: string;
  satuan: string;
  harga_beli: string;
  harga_jual: string;
  status_pesanan: string;
  status_pembayaran: string;
};

function isianAwal(p?: Pesanan): Isian {
  return {
    akun_pelanggan: p?.akun_pelanggan ?? "",
    platform: p?.platform ?? "",
    tanggal_pesanan: p?.tanggal_pesanan ?? hariIniISO(),
    tanggal_kedaluwarsa: p?.tanggal_kedaluwarsa ?? "",
    tenggat_pengerjaan: p?.tenggat_pengerjaan ?? "",
    katalog: p?.katalog ?? "",
    jumlah: String(p?.jumlah ?? 1),
    keterangan: p?.keterangan ?? "",
    tangan_pertama: p?.tangan_pertama ?? "",
    fee_tambahan: String(p?.fee_tambahan ?? 0),
    satuan: "1",
    harga_beli: String(p?.harga_beli ?? p?.harga_modal ?? 0),
    harga_jual: String(p?.harga_jual ?? 0),
    status_pesanan: p?.status_pesanan ?? "baru",
    status_pembayaran: p?.status_pembayaran ?? "belum_lunas",
  };
}

export function FormPesanan({
  pemicu,
  pesanan,
}: {
  pemicu: ReactNode;
  pesanan?: Pesanan | undefined;
}) {
  const [buka, setBuka] = useState(false);
  const [isian, setIsian] = useState<Isian>(() => isianAwal(pesanan));

  const simpan = useSimpan<PesananBaru>(
    "pesanan",
    pesanan ? "Pesanan diperbarui ♡" : "Pesanan baru tersimpan ♡"
  );

  useEffect(() => {
    if (buka) setIsian(isianAwal(pesanan));
  }, [buka, pesanan]);

  const ubah = (k: keyof Isian) => (v: string) => {
    setIsian((s) => ({ ...s, [k]: v }));
  };

  const jumlah = Math.max(1, Number(isian.jumlah) || 1);
  const satuan = Math.max(1, Number(isian.satuan) || 1);
  const beliInput = Math.max(0, Number(isian.harga_beli) || 0);
  const jualInput = Math.max(0, Number(isian.harga_jual) || 0);
  const feeTambahan = Math.max(0, Number(isian.fee_tambahan) || 0);

  const totalJual = (jualInput * jumlah) / satuan;
  const totalBeli = (beliInput * jumlah) / satuan;
  const keuntunganHitung = totalJual - totalBeli + feeTambahan;

  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!isian.platform.trim()) {
      toast.error("Pilih platform dulu ya");
      return;
    }
    if (!isian.katalog.trim()) {
      toast.error("Pilih katalog dulu ya");
      return;
    }

    simpan.mutate(
      {
        ...(pesanan ? { id: pesanan.id } : {}),
        akun_pelanggan: isian.akun_pelanggan.trim(),
        nama_pelanggan: isian.akun_pelanggan.trim(),
        platform: isian.platform.trim(),
        tanggal_pesanan: isian.tanggal_pesanan,
        tanggal_kedaluwarsa: isian.tanggal_kedaluwarsa || null,
        tenggat_pengerjaan: isian.tenggat_pengerjaan || null,
        katalog: isian.katalog.trim(),
        nama_produk: isian.katalog.trim(),
        jumlah,
        keterangan: isian.keterangan.trim() || null,
        tangan_pertama: isian.tangan_pertama.trim() || null,
        fee_tambahan: feeTambahan,
        // Simpan harga per 1 satuan agar konsisten dengan jumlah.
        // harga_modal disamakan dengan harga_beli karena modul ringkasan
        // dan data lama project masih menggunakan kolom harga_modal.
        harga_beli: beliInput / satuan,
        harga_modal: beliInput / satuan,
        harga_jual: jualInput / satuan,
        keuntungan: keuntunganHitung,
        status_pesanan: isian.status_pesanan,
        status_pembayaran: isian.status_pembayaran,
      },
      {
        onSuccess: () => setBuka(false),
      }
    );
  }

  return (
    <Dialog open={buka} onOpenChange={setBuka}>
      <DialogTrigger asChild>{pemicu}</DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl italic font-medium">
            {pesanan ? "Ubah Pesanan" : "Catat Pesanan Baru"}
          </DialogTitle>
          <DialogDescription>
            Lengkapi detail pesanan. Keuntungan akan dihitung otomatis.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={kirim} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Kolom label="Akun pelanggan">
              <Input
                required
                value={isian.akun_pelanggan}
                onChange={(e) => ubah("akun_pelanggan")(e.target.value)}
                placeholder="Nama akun pelanggan"
              />
            </Kolom>

            <Kolom label="Platform">
              <PilihanBebas
                nilai={isian.platform}
                opsi={OPSI_PLATFORM}
                onChange={ubah("platform")}
                placeholder="Pilih platform"
                placeholderKetik="Ketik nama platform"
              />
            </Kolom>

            <Kolom label="Tanggal pesanan">
              <Input
                type="date"
                required
                value={isian.tanggal_pesanan}
                onChange={(e) => ubah("tanggal_pesanan")(e.target.value)}
              />
            </Kolom>

            <Kolom label="Tanggal kedaluwarsa">
              <Input
                type="date"
                value={isian.tanggal_kedaluwarsa}
                onChange={(e) => ubah("tanggal_kedaluwarsa")(e.target.value)}
              />
            </Kolom>

            <Kolom label="Tenggat pengerjaan">
              <Input
                type="date"
                value={isian.tenggat_pengerjaan}
                onChange={(e) => ubah("tenggat_pengerjaan")(e.target.value)}
              />
            </Kolom>

            <Kolom label="Katalog">
              <PilihanBebas
                nilai={isian.katalog}
                opsi={OPSI_KATALOG}
                onChange={ubah("katalog")}
                placeholder="Pilih katalog"
                placeholderKetik="Ketik nama produk / layanan"
              />
            </Kolom>

            <Kolom label="Jumlah">
              <Input
                type="number"
                min={1}
                required
                value={isian.jumlah}
                onChange={(e) => ubah("jumlah")(e.target.value)}
              />
            </Kolom>

            <Kolom label="Tangan pertama">
              <Input
                value={isian.tangan_pertama}
                onChange={(e) => ubah("tangan_pertama")(e.target.value)}
                placeholder="Nama / sumber tangan pertama"
              />
            </Kolom>

            <Kolom label="Harga per">
              <Select value={isian.satuan} onValueChange={ubah("satuan")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OPSI_SATUAN.map((s) => (
                    <SelectItem key={s.nilai} value={s.nilai}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Kolom>

            <Kolom label="Fee tambahan dari buyer (opsional)">
              <Input
                type="number"
                min={0}
                value={isian.fee_tambahan}
                onChange={(e) => ubah("fee_tambahan")(e.target.value)}
                placeholder="Isi jika buyer memberi lebih"
              />
            </Kolom>

            <Kolom label="Harga beli / modal">
              <Input
                type="number"
                min={0}
                required
                value={isian.harga_beli}
                onChange={(e) => ubah("harga_beli")(e.target.value)}
              />
            </Kolom>

            <Kolom label="Harga jual">
              <Input
                type="number"
                min={0}
                required
                value={isian.harga_jual}
                onChange={(e) => ubah("harga_jual")(e.target.value)}
              />
            </Kolom>

            <Kolom label="Status pesanan">
              <Select
                value={isian.status_pesanan}
                onValueChange={ubah("status_pesanan")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_PESANAN.map((s) => (
                    <SelectItem key={s.nilai} value={s.nilai}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Kolom>

            <Kolom label="Status pembayaran">
              <Select
                value={isian.status_pembayaran}
                onValueChange={ubah("status_pembayaran")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih status pembayaran" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_PEMBAYARAN.map((s) => (
                    <SelectItem key={s.nilai} value={s.nilai}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Kolom>

            <Kolom label="Keterangan" className="sm:col-span-2">
              <Textarea
                rows={3}
                value={isian.keterangan}
                onChange={(e) => ubah("keterangan")(e.target.value)}
                placeholder="Tambahkan detail pesanan..."
              />
            </Kolom>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-2xl bg-blush p-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">
                Total modal
              </p>
              <p className="font-display text-xl font-semibold">
                {formatRupiah(totalBeli)}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-muted-foreground">
                Total penjualan
              </p>
              <p className="font-display text-xl font-semibold">
                {formatRupiah(totalJual)}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-muted-foreground">
                Keuntungan
              </p>
              <p className="font-display text-xl font-semibold text-accent-foreground">
                {formatRupiah(keuntunganHitung)}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBuka(false)}
            >
              Batal
            </Button>

            <Button type="submit" disabled={simpan.isPending}>
              {simpan.isPending ? "Menyimpan…" : "Simpan Pesanan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Dropdown dengan opsi "Lainnya" yang memunculkan kolom ketik. */
function PilihanBebas({
  nilai,
  opsi,
  onChange,
  placeholder,
  placeholderKetik,
}: {
  nilai: string;
  opsi: string[];
  onChange: (v: string) => void;
  placeholder: string;
  placeholderKetik: string;
}) {
  const [lainnya, setLainnya] = useState(
    () => nilai !== "" && !opsi.includes(nilai)
  );

  useEffect(() => {
    if (opsi.includes(nilai)) setLainnya(false);
    else if (nilai !== "") setLainnya(true);
  }, [nilai, opsi]);

  return (
    <div className="grid gap-2">
      <Select
        value={lainnya ? LAINNYA : nilai}
        onValueChange={(v) => {
          if (v === LAINNYA) {
            setLainnya(true);
            onChange("");
          } else {
            setLainnya(false);
            onChange(v);
          }
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {opsi.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
          <SelectItem value={LAINNYA}>Lainnya (ketik sendiri)</SelectItem>
        </SelectContent>
      </Select>

      {lainnya && (
        <Input
          autoFocus
          value={nilai}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholderKetik}
        />
      )}
    </div>
  );
}

export function Kolom({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={"grid gap-1.5 " + (className ?? "")}>
      <Label className="text-xs font-semibold text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}
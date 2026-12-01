CREATE OR REPLACE FUNCTION public.atur_diperbarui_pada()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.diperbarui_pada = now();
  RETURN NEW;
END;
$$;

-- PESANAN
CREATE TABLE public.pesanan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  nama_pelanggan text NOT NULL,
  kontak_pelanggan text,
  nama_produk text NOT NULL,
  jumlah integer NOT NULL DEFAULT 1,
  harga_modal numeric(14,2) NOT NULL DEFAULT 0,
  harga_jual numeric(14,2) NOT NULL DEFAULT 0,
  ongkir numeric(14,2) NOT NULL DEFAULT 0,
  status_pesanan text NOT NULL DEFAULT 'baru' CHECK (status_pesanan IN ('baru','diproses','dikirim','selesai','dibatalkan')),
  status_pembayaran text NOT NULL DEFAULT 'belum_lunas' CHECK (status_pembayaran IN ('belum_lunas','lunas')),
  tanggal_pesanan date NOT NULL DEFAULT CURRENT_DATE,
  catatan text,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diperbarui_pada timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pesanan TO authenticated;
GRANT ALL ON public.pesanan TO service_role;
ALTER TABLE public.pesanan ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pemilik melihat pesanan" ON public.pesanan FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Pemilik menambah pesanan" ON public.pesanan FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Pemilik mengubah pesanan" ON public.pesanan FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Pemilik menghapus pesanan" ON public.pesanan FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER pesanan_diperbarui BEFORE UPDATE ON public.pesanan FOR EACH ROW EXECUTE FUNCTION public.atur_diperbarui_pada();
CREATE INDEX pesanan_user_tanggal_idx ON public.pesanan (user_id, tanggal_pesanan DESC);

-- TRANSAKSI KEUANGAN
CREATE TABLE public.transaksi_keuangan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  jenis text NOT NULL CHECK (jenis IN ('pemasukan','pengeluaran')),
  kategori text NOT NULL DEFAULT 'Lainnya',
  nominal numeric(14,2) NOT NULL DEFAULT 0,
  keterangan text,
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diperbarui_pada timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transaksi_keuangan TO authenticated;
GRANT ALL ON public.transaksi_keuangan TO service_role;
ALTER TABLE public.transaksi_keuangan ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pemilik melihat transaksi" ON public.transaksi_keuangan FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Pemilik menambah transaksi" ON public.transaksi_keuangan FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Pemilik mengubah transaksi" ON public.transaksi_keuangan FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Pemilik menghapus transaksi" ON public.transaksi_keuangan FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER transaksi_diperbarui BEFORE UPDATE ON public.transaksi_keuangan FOR EACH ROW EXECUTE FUNCTION public.atur_diperbarui_pada();
CREATE INDEX transaksi_user_tanggal_idx ON public.transaksi_keuangan (user_id, tanggal DESC);

-- PENGINGAT
CREATE TABLE public.pengingat (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  judul text NOT NULL,
  deskripsi text,
  waktu_pengingat timestamptz NOT NULL DEFAULT now(),
  prioritas text NOT NULL DEFAULT 'sedang' CHECK (prioritas IN ('rendah','sedang','tinggi')),
  selesai boolean NOT NULL DEFAULT false,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diperbarui_pada timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pengingat TO authenticated;
GRANT ALL ON public.pengingat TO service_role;
ALTER TABLE public.pengingat ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pemilik melihat pengingat" ON public.pengingat FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Pemilik menambah pengingat" ON public.pengingat FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Pemilik mengubah pengingat" ON public.pengingat FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Pemilik menghapus pengingat" ON public.pengingat FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER pengingat_diperbarui BEFORE UPDATE ON public.pengingat FOR EACH ROW EXECUTE FUNCTION public.atur_diperbarui_pada();

-- CATATAN
CREATE TABLE public.catatan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  judul text NOT NULL DEFAULT '',
  isi text NOT NULL DEFAULT '',
  warna text NOT NULL DEFAULT 'pink' CHECK (warna IN ('pink','lavender','krem','putih','cokelat')),
  disematkan boolean NOT NULL DEFAULT false,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diperbarui_pada timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.catatan TO authenticated;
GRANT ALL ON public.catatan TO service_role;
ALTER TABLE public.catatan ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pemilik melihat catatan" ON public.catatan FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Pemilik menambah catatan" ON public.catatan FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Pemilik mengubah catatan" ON public.catatan FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Pemilik menghapus catatan" ON public.catatan FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER catatan_diperbarui BEFORE UPDATE ON public.catatan FOR EACH ROW EXECUTE FUNCTION public.atur_diperbarui_pada();
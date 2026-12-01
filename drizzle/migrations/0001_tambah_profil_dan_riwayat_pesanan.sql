-- PROFIL
CREATE TABLE public.profil (
  id uuid PRIMARY KEY,
  nama text,
  nama_toko text,
  foto_url text,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diperbarui_pada timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profil TO authenticated;
GRANT ALL ON public.profil TO service_role;
ALTER TABLE public.profil ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pemilik melihat profil" ON public.profil FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Pemilik membuat profil" ON public.profil FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Pemilik mengubah profil" ON public.profil FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE TRIGGER profil_diperbarui BEFORE UPDATE ON public.profil FOR EACH ROW EXECUTE FUNCTION public.atur_diperbarui_pada();

CREATE OR REPLACE FUNCTION public.buat_profil_pengguna_baru()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profil (id, nama, foto_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.buat_profil_pengguna_baru() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER saat_pengguna_baru_dibuat
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.buat_profil_pengguna_baru();

-- Backfill profil untuk akun yang sudah ada
INSERT INTO public.profil (id, nama, foto_url)
SELECT u.id,
       COALESCE(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', split_part(u.email, '@', 1)),
       u.raw_user_meta_data->>'avatar_url'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- RIWAYAT PESANAN
CREATE TABLE public.riwayat_pesanan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pesanan_id uuid NOT NULL REFERENCES public.pesanan(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  status_lama text,
  status_baru text NOT NULL,
  diubah_pada timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.riwayat_pesanan TO authenticated;
GRANT ALL ON public.riwayat_pesanan TO service_role;
ALTER TABLE public.riwayat_pesanan ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pemilik melihat riwayat pesanan" ON public.riwayat_pesanan FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE INDEX riwayat_pesanan_pesanan_idx ON public.riwayat_pesanan (pesanan_id, diubah_pada DESC);

CREATE OR REPLACE FUNCTION public.catat_riwayat_status_pesanan()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.riwayat_pesanan (pesanan_id, user_id, status_lama, status_baru)
    VALUES (NEW.id, NEW.user_id, NULL, NEW.status_pesanan);
  ELSIF NEW.status_pesanan IS DISTINCT FROM OLD.status_pesanan THEN
    INSERT INTO public.riwayat_pesanan (pesanan_id, user_id, status_lama, status_baru)
    VALUES (NEW.id, NEW.user_id, OLD.status_pesanan, NEW.status_pesanan);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.catat_riwayat_status_pesanan() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER pesanan_catat_riwayat
AFTER INSERT OR UPDATE OF status_pesanan ON public.pesanan
FOR EACH ROW EXECUTE FUNCTION public.catat_riwayat_status_pesanan();
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      catatan: {
        Row: {
          dibuat_pada: string
          diperbarui_pada: string
          disematkan: boolean
          id: string
          isi: string
          judul: string
          user_id: string
          warna: string
        }
        Insert: {
          dibuat_pada?: string
          diperbarui_pada?: string
          disematkan?: boolean
          id?: string
          isi?: string
          judul?: string
          user_id?: string
          warna?: string
        }
        Update: {
          dibuat_pada?: string
          diperbarui_pada?: string
          disematkan?: boolean
          id?: string
          isi?: string
          judul?: string
          user_id?: string
          warna?: string
        }
        Relationships: []
      }
      pengingat: {
        Row: {
          deskripsi: string | null
          dibuat_pada: string
          diperbarui_pada: string
          id: string
          judul: string
          prioritas: string
          selesai: boolean
          user_id: string
          waktu_pengingat: string
        }
        Insert: {
          deskripsi?: string | null
          dibuat_pada?: string
          diperbarui_pada?: string
          id?: string
          judul: string
          prioritas?: string
          selesai?: boolean
          user_id?: string
          waktu_pengingat?: string
        }
        Update: {
          deskripsi?: string | null
          dibuat_pada?: string
          diperbarui_pada?: string
          id?: string
          judul?: string
          prioritas?: string
          selesai?: boolean
          user_id?: string
          waktu_pengingat?: string
        }
        Relationships: []
      }
      pesanan: {
        Row: {
          admin: number
          akun_pelanggan: string
          catatan: string | null
          dibuat_pada: string
          diperbarui_pada: string
          fee_tambahan: number
          harga_beli: number
          harga_jual: number
          harga_modal: number
          id: string
          jumlah: number
          katalog: string
          keterangan: string | null
          keuntungan: number
          kontak_pelanggan: string | null
          nama_pelanggan: string
          nama_produk: string
          ongkir: number
          platform: string
          status_pembayaran: string
          status_pesanan: string
          tanggal_kedaluwarsa: string | null
          tanggal_pesanan: string
          tangan_pertama: string | null
          tenggat_pengerjaan: string | null
          user_id: string
        }
        Insert: {
          admin?: number
          akun_pelanggan?: string
          catatan?: string | null
          dibuat_pada?: string
          diperbarui_pada?: string
          fee_tambahan?: number
          harga_beli?: number
          harga_jual?: number
          harga_modal?: number
          id?: string
          jumlah?: number
          katalog?: string
          keterangan?: string | null
          keuntungan?: number
          kontak_pelanggan?: string | null
          nama_pelanggan?: string
          nama_produk?: string
          ongkir?: number
          platform?: string
          status_pembayaran?: string
          status_pesanan?: string
          tanggal_kedaluwarsa?: string | null
          tanggal_pesanan?: string
          tangan_pertama?: string | null
          tenggat_pengerjaan?: string | null
          user_id?: string
        }
        Update: {
          admin?: number
          akun_pelanggan?: string
          catatan?: string | null
          dibuat_pada?: string
          diperbarui_pada?: string
          fee_tambahan?: number
          harga_beli?: number
          harga_jual?: number
          harga_modal?: number
          id?: string
          jumlah?: number
          katalog?: string
          keterangan?: string | null
          keuntungan?: number
          kontak_pelanggan?: string | null
          nama_pelanggan?: string
          nama_produk?: string
          ongkir?: number
          platform?: string
          status_pembayaran?: string
          status_pesanan?: string
          tanggal_kedaluwarsa?: string | null
          tanggal_pesanan?: string
          tangan_pertama?: string | null
          tenggat_pengerjaan?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profil: {
        Row: {
          dibuat_pada: string
          diperbarui_pada: string
          foto_url: string | null
          id: string
          nama: string | null
          nama_toko: string | null
        }
        Insert: {
          dibuat_pada?: string
          diperbarui_pada?: string
          foto_url?: string | null
          id: string
          nama?: string | null
          nama_toko?: string | null
        }
        Update: {
          dibuat_pada?: string
          diperbarui_pada?: string
          foto_url?: string | null
          id?: string
          nama?: string | null
          nama_toko?: string | null
        }
        Relationships: []
      }
      riwayat_pesanan: {
        Row: {
          diubah_pada: string
          id: string
          pesanan_id: string
          status_baru: string
          status_lama: string | null
          user_id: string
        }
        Insert: {
          diubah_pada?: string
          id?: string
          pesanan_id: string
          status_baru: string
          status_lama?: string | null
          user_id: string
        }
        Update: {
          diubah_pada?: string
          id?: string
          pesanan_id?: string
          status_baru?: string
          status_lama?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "riwayat_pesanan_pesanan_id_fkey"
            columns: ["pesanan_id"]
            isOneToOne: false
            referencedRelation: "pesanan"
            referencedColumns: ["id"]
          },
        ]
      }
      transaksi_keuangan: {
        Row: {
          dibuat_pada: string
          diperbarui_pada: string
          id: string
          jenis: string
          kategori: string
          keterangan: string | null
          nominal: number
          tanggal: string
          user_id: string
        }
        Insert: {
          dibuat_pada?: string
          diperbarui_pada?: string
          id?: string
          jenis: string
          kategori?: string
          keterangan?: string | null
          nominal?: number
          tanggal?: string
          user_id?: string
        }
        Update: {
          dibuat_pada?: string
          diperbarui_pada?: string
          id?: string
          jenis?: string
          kategori?: string
          keterangan?: string | null
          nominal?: number
          tanggal?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
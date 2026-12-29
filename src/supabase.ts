import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key ? createClient(url, key) : null

export type Produk = {
  id: number
  nama: string
  harga: number | null
  gambar_url: string
  foto_lain: string[] | null
  deskripsi: string | null
}

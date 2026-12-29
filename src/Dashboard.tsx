import { useState, type FormEvent } from 'react'
import { supabase, type Produk } from './supabase'
import { rupiah } from './App'

export default function Dashboard({ produk, muat }: { produk: Produk[]; muat: () => Promise<unknown> }) {
  const [edit, setEdit] = useState<Produk | null>(null)
  const [pesan, setPesan] = useState('')
  const [sibuk, setSibuk] = useState(false)

  async function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const file = f.get('foto') as File
    let gambar_url = edit?.gambar_url ?? ''
    const tambahan = (f.getAll('lain') as File[]).filter((x) => x.size)
    let foto_lain = edit?.foto_lain ?? []
    setSibuk(true)
    setPesan('')
    try {
      const unggah = async (x: File) => {
        const nama = `${crypto.randomUUID()}.${x.name.split('.').pop()}`
        const { error } = await supabase!.storage.from('produk').upload(nama, x)
        if (error) throw error
        return supabase!.storage.from('produk').getPublicUrl(nama).data.publicUrl
      }
      if (file.size) gambar_url = await unggah(file)
      if (tambahan.length) foto_lain = await Promise.all(tambahan.map(unggah))
      const harga = String(f.get('harga'))
      const isi = { nama: String(f.get('nama')), harga: harga ? Number(harga) : null, gambar_url, foto_lain, deskripsi: String(f.get('deskripsi')) }
      const { error } = edit
        ? await supabase!.from('produk').update(isi).eq('id', edit.id)
        : await supabase!.from('produk').insert(isi)
      if (error) throw error
      form.reset()
      setEdit(null)
      setPesan('Produk tersimpan.')
      await muat()
    } catch (err) {
      setPesan('Gagal menyimpan: ' + (err as Error).message)
    } finally {
      setSibuk(false)
    }
  }

  async function hapus(p: Produk) {
    if (!confirm(`Hapus ${p.nama}?`)) return
    const { error } = await supabase!.from('produk').delete().eq('id', p.id)
    setPesan(error ? 'Gagal menghapus: ' + error.message : 'Produk dihapus.')
    await muat()
  }

  return (
    <main className="dash">
      <div className="judul">
        <h1>Dashboard</h1>
        <span>{produk.length} produk</span>
      </div>
      {pesan && <p className="pesan" role="status">{pesan}</p>}

      <div className="kolom">
        <form className="kartu isian" key={edit?.id ?? 'baru'} onSubmit={simpan}>
          <h2>{edit ? 'Ubah produk' : 'Tambah produk'}</h2>
          <label>Nama produk<input name="nama" required placeholder="Kaos AWKDW Hitam" defaultValue={edit?.nama} /></label>
          <label>Harga (Rp)<input name="harga" type="number" min="0" placeholder="Kosongkan jika belum ada" defaultValue={edit?.harga ?? ''} /></label>
          <label>Deskripsi<textarea name="deskripsi" rows={4} placeholder="Bahan, warna, detail sablon" defaultValue={edit?.deskripsi ?? ''} /></label>
          <label>{edit ? 'Ganti foto utama (opsional)' : 'Foto utama'}<input name="foto" type="file" accept="image/*" required={!edit} /></label>
          <label>{edit ? 'Ganti semua foto lain (opsional)' : 'Foto lain (bisa pilih beberapa)'}<input name="lain" type="file" accept="image/*" multiple /></label>
          <button className="utama" disabled={sibuk}>{sibuk ? 'Menyimpan…' : 'Simpan produk'}</button>
          {edit && <button type="button" onClick={() => setEdit(null)}>Batal</button>}
        </form>

        <section className="kartu">
          <h2>Daftar produk</h2>
          {!produk.length && <p>Belum ada produk. Tambahkan lewat form “Tambah produk”.</p>}
          <ul>
            {produk.map((p) => (
              <li key={p.id}>
                <img src={p.gambar_url} alt="" />
                <span><strong>{p.nama}</strong><br />{rupiah(p.harga)}</span>
                <button onClick={() => setEdit(p)}>Ubah</button>
                <button className="hapus" onClick={() => hapus(p)}>Hapus</button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}

import { useState } from 'react'
import type { Produk } from './supabase'
import { rupiah } from './App'

export default function Detail({ p }: { p: Produk }) {
  const foto = [p.gambar_url, ...(p.foto_lain ?? [])]
  const [aktif, setAktif] = useState(foto[0])

  return (
    <main className="detail">
      <section className="info">
        <a className="kembali" href="#katalog"><span>←</span> Back to Catalog</a>
        <h1>{p.nama}</h1>
        <p className="harga">{rupiah(p.harga)}</p>
        {p.deskripsi && (
          <details open>
            <summary>DETAIL PRODUCT</summary>
            <p className="teks">{p.deskripsi}</p>
          </details>
        )}
        <details open>
          <summary>SIZE CHART (CM)</summary>
          <img src="./size-chart.jpg" alt="Size I, II, III, IV. Panjang 67, 70, 73, 76. Lebar 53, 55, 57, 59. Lengan 22, 23, 24, 25 cm." />
        </details>
        
      </section>
      <img className="utama-foto" src={aktif} alt={p.nama} />
      <div className="thumbs">
        {foto.map((f, i) => (
          <button key={f} onClick={() => setAktif(f)} aria-pressed={f === aktif} aria-label={`Foto ${i + 1}`}>
            <img src={f} alt="" />
          </button>
        ))}
      </div>
    </main>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import { supabase, type Produk } from './supabase'
import Dashboard from './Dashboard'
import Detail from './Detail'

const contoh: Produk[] = [{ id: 0, nama: 'Kaos AWKDW hitam', harga: null, gambar_url: './contoh.jpg', foto_lain: [], deskripsi: null }]

export const rupiah = (n: number | null) =>
  n === null ? 'Coming soon' : 'Rp' + n.toLocaleString('id-ID')

// Ubah tulisan tentang toko di sini
const TENTANG = "A.W.K.D.W.co was born from the desire to tell stories through clothing. Every design is crafted with its own unique character, made for those who dare to stand out. To us, a T-shirt is more than just something you wear. it's a canvas. A.W.K.D.W.co brings art, ideas, and creativity to life through designs you can wear and take anywhere."

export default function App() {
  const [produk, setProduk] = useState<Produk[]>(supabase ? [] : contoh)
  const [status, setStatus] = useState(supabase ? 'Memuat katalog…' : '')
  const [admin, setAdmin] = useState(false)
  const [panel, setPanel] = useState(false)
  const [menu, setMenu] = useState(false)
  const [dashboard, setDashboard] = useState(false)
  const [pesan, setPesan] = useState('')

  const [hash, setHash] = useState(location.hash)
  const dipilih = produk.find((p) => hash === `#produk-${p.id}`)

  useEffect(() => {
    const ubah = () => setHash(location.hash)
    addEventListener('hashchange', ubah)
    return () => removeEventListener('hashchange', ubah)
  }, [])

  useEffect(() => {
    const bagian = hash && document.getElementById(hash.slice(1))
    if (bagian) bagian.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo(0, 0)
  }, [hash, dashboard])

  async function muat() {
    if (!supabase) return
    const { data, error } = await supabase.from('produk').select('*').order('id', { ascending: false })
    if (error) return setStatus('Katalog gagal dimuat. Muat ulang halaman.')
    setProduk(data)
    setStatus(data.length ? '' : 'Belum ada produk.')
  }

  async function cekAdmin() {
    const { data } = await supabase!.rpc('is_admin')
    setAdmin(data === true)
    return data === true
  }

  useEffect(() => {
    muat()
    supabase?.auth.getSession().then(({ data }) => { if (data.session) cekAdmin() })
  }, [])

  async function masuk(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase) return setPesan('Supabase belum diatur. Isi file .env dulu.')
    const f = new FormData(e.currentTarget)
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get('email')),
      password: String(f.get('password')),
    })
    if (error) return setPesan('Email atau kata sandi salah.')
    if (!(await cekAdmin())) {
      await supabase.auth.signOut()
      return setPesan('Akun ini bukan admin.')
    }
    setPesan('')
    setPanel(false)
    setMenu(false)
    setDashboard(true)
  }

  async function keluar() {
    await supabase?.auth.signOut()
    setAdmin(false)
    setDashboard(false)
  }

  return (
    <>
      <header>
        <a className="brand" href="#" onClick={() => setDashboard(false)}>
          <img src="./logo-hitam.jpg" alt="AWKDW.CO" />
        </a>
        <button className="garis" onClick={() => setMenu(true)} aria-label="Buka menu" aria-expanded={menu}>☰</button>
      </header>

      {menu && <div className="tirai" onClick={() => setMenu(false)} />}
      <aside className={menu ? 'buka' : ''} onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
        <div className="atas">
          <span className="label">EXPLORE US</span>
          <button className="tutup" onClick={() => setMenu(false)} aria-label="Tutup menu">✕</button>
        </div>
        <nav>
          {[['katalog', 'Catalog'], ['ukuran', 'Size Chart'], ['tentang', 'About Us']].map(([id, nama], i) => (
            <a key={id} href={`#${id}`} onClick={() => {
              setDashboard(false)
              setMenu(false)
              document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
            }}><small>0{i + 1}</small>{nama}</a>
          ))}
          <a href="https://www.instagram.com/awkdw.co" target="_blank" rel="noreferrer"><small>04</small>Instagram<span>↗</span></a>
        </nav>
        {admin ? (
          <div className="rahasia">
            <button onClick={() => { setDashboard(true); setMenu(false) }}>Dashboard</button>
            <button onClick={keluar}>Log Out</button>
          </div>
        ) : (
          <div className="rahasia">
            <button onClick={() => setPanel(!panel)} aria-expanded={panel}>Admin Area ↗</button>
            {panel && (
              <form onSubmit={masuk}>
                <label>Email<input name="email" type="email" required /></label>
                <label>Kata sandi<input name="password" type="password" required /></label>
                <button className="utama">Masuk</button>
                {pesan && <p role="alert">{pesan}</p>}
              </form>
            )}
          </div>
        )}
        <p className="slogan">Be you, do it your way.</p>
      </aside>

      {admin && dashboard ? (
        <Dashboard produk={produk} muat={muat} />
      ) : dipilih ? (
        <Detail key={dipilih.id} p={dipilih} />
      ) : (
        <main>
          <section className="hero">
            <div>
              <span className="label">A.W.K.D.W.CO</span>
              <h1>Art Without Knowing <em>the why.</em></h1>
              <p>Find your next favourite.</p>
              <a className="tombol" href="#katalog">VIEW CATALOG</a>
            </div>
            <img src="./logo.jpg" alt="Logo AWKDW" />
          </section>

          <section id="katalog" className="katalog">
            <span className="label">CATALOG</span>
            <h2>Find what's truly <em>you!</em></h2>
            {status && <p>{status}</p>}
            <div className="grid">
              {produk.map((p) => (
                <a className="produk" key={p.id} href={`#produk-${p.id}`}>
                  <div className="bingkai">
                    <img src={p.gambar_url} alt="" loading="lazy" />
                    {p.foto_lain?.[0] && <img className="kedua" src={p.foto_lain[0]} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />}
                  </div>
                  <h3>{p.nama}</h3>
                  <p>{rupiah(p.harga)}</p>
                </a>
              ))}
            </div>
          </section>

          <section id="ukuran" className="ukuran">
            <div>
              <h2>Choose your size.</h2>
              <p>Cek size chart mu! Semua ukuran dalam sentimeter.</p>
              <img src="./size-chart.jpg" alt="Gambar cara mengukur panjang, lebar, dan lengan kaos" />
            </div>
            <div className="tabel">
              <div className="atas"><span className="label">SIZE CHART</span><span className="label">CM</span></div>
              <table>
                <thead><tr><th>SIZE</th><th>I</th><th>II</th><th>III</th><th>IV</th></tr></thead>
                <tbody>
                  {[['Panjang', 67, 70, 73, 76], ['Lebar', 53, 55, 57, 59], ['Lengan', 22, 23, 24, 25]].map((baris) => (
                    <tr key={baris[0]}>{baris.map((x, i) => <td key={i}>{x}</td>)}</tr>
                  ))}
                </tbody>
              </table>
              <p>* Ukur kaos favoritmu dari sisi ke sisi untuk membandingkan.</p>
            </div>
          </section>

          <section id="tentang" className="tentang">
            <span className="label">ABOUT US</span>
            <h2>Art without knowing <em>the why.</em></h2>
            <p>{TENTANG}</p>
          </section>
        </main>
      )}

      <footer>
        <a href="https://www.instagram.com/awkdw.co">@awkdw.co</a>
        <span>© 2026 A.W.K.D.W.co</span>
      </footer>
    </>
  )
}

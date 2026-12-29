# Web A.W.K.D.W.co

1. Buat project di supabase.com, lalu jalankan `supabase.sql` di SQL Editor.
2. Authentication > Users > Add user (buat akun admin), lalu jalankan perintah `insert` di bagian akhir SQL.
3. Matikan pendaftaran user baru di pengaturan Authentication.
4. Salin `.env.example` menjadi `.env`, isi Project URL dan anon key. Jangan pernah memakai service_role key.
5. `npm install` lalu `npm run dev`.
6. Online: `npm run build`, lalu unggah isi folder `dist` ke hosting (GitHub Pages, Netlify, atau Vercel).

Tanpa `.env`, web menampilkan satu produk contoh.

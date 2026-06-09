import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const layananData = [
  {
    id: 1,
    nama: 'Pemeriksaan Umum',
    harga: 'Rp 75.000',
    deskripsi: 'Pemeriksaan kesehatan umum oleh dokter umum berpengalaman. Meliputi pemeriksaan fisik, tekanan darah, dan konsultasi.',
    img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=250&fit=crop',
    kategori: 'Umum',
  },
  {
    id: 2,
    nama: 'Konsultasi Dokter Spesialis',
    harga: 'Rp 200.000',
    deskripsi: 'Konsultasi dengan dokter spesialis sesuai kebutuhan. Tersedia spesialis penyakit dalam, anak, dan lainnya.',
    img: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=250&fit=crop',
    kategori: 'Spesialis',
  },
  {
    id: 3,
    nama: 'Pemeriksaan Laboratorium',
    harga: 'Rp 150.000',
    deskripsi: 'Pemeriksaan darah lengkap, urine, dan berbagai tes laboratorium lainnya dengan hasil cepat dan akurat.',
    img: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=400&h=250&fit=crop',
    kategori: 'Laboratorium',
  },
  {
    id: 4,
    nama: 'Vaksinasi & Imunisasi',
    harga: 'Rp 120.000',
    deskripsi: 'Layanan vaksinasi lengkap untuk anak dan dewasa. Tersedia vaksin influenza, hepatitis, dan lainnya.',
    img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=250&fit=crop',
    kategori: 'Preventif',
  },
  {
    id: 5,
    nama: 'Fisioterapi',
    harga: 'Rp 175.000',
    deskripsi: 'Terapi fisik untuk pemulihan cedera, nyeri otot, dan rehabilitasi pasca operasi oleh fisioterapis bersertifikat.',
    img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=250&fit=crop',
    kategori: 'Terapi',
  },
  {
    id: 6,
    nama: 'USG & Radiologi',
    harga: 'Rp 250.000',
    deskripsi: 'Pemeriksaan USG abdomen, kandungan, dan rontgen dengan peralatan modern dan hasil akurat.',
    img: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400&h=250&fit=crop',
    kategori: 'Radiologi',
  },
  {
    id: 7,
    nama: 'Perawatan Luka',
    harga: 'Rp 85.000',
    deskripsi: 'Perawatan dan pembersihan luka, ganti perban, serta penanganan luka bakar ringan hingga sedang.',
    img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=250&fit=crop',
    kategori: 'Umum',
  },
  {
    id: 8,
    nama: 'Medical Check Up',
    harga: 'Rp 350.000',
    deskripsi: 'Paket pemeriksaan kesehatan menyeluruh meliputi darah lengkap, EKG, rontgen dada, dan konsultasi dokter.',
    img: 'https://images.unsplash.com/photo-1551190822-a9333d879b1f?w=400&h=250&fit=crop',
    kategori: 'Preventif',
  },
];

const kategoriList = ['Semua', 'Umum', 'Spesialis', 'Laboratorium', 'Preventif', 'Terapi', 'Radiologi'];

const LayananPage = () => {
  const [search, setSearch] = useState('');
  const [kategori, setKategori] = useState('Semua');
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const filtered = layananData.filter((l) => {
    const matchSearch = l.nama.toLowerCase().includes(search.toLowerCase()) ||
      l.deskripsi.toLowerCase().includes(search.toLowerCase());
    const matchKategori = kategori === 'Semua' || l.kategori === kategori;
    return matchSearch && matchKategori;
  });

  return (
    <div className="min-h-screen bg-[#f5faf6]">
      {/* Header hijau */}
      <div className="bg-[#2eaa4e] pt-8 pb-12 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-green-200 text-sm mb-3">
            <Link to="/patient-home" className="hover:text-white">🏠</Link>
            <span>›</span>
            <span className="text-white font-medium">Layanan</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-6">Layanan</h1>
          {/* Search */}
          <div className="relative max-w-2xl">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari Layanan..."
              className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-white/50 shadow-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 -mt-4">
        {/* Filter kategori */}
        <div className="flex gap-2 flex-wrap mb-6">
          {kategoriList.map((k) => (
            <button
              key={k}
              onClick={() => setKategori(k)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                kategori === k
                  ? 'bg-[#2eaa4e] text-white shadow'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        {/* Grid layanan */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {filtered.map((l) => (
            <div key={l.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition">
              <div className="h-40 overflow-hidden">
                <img
                  src={l.img}
                  alt={l.nama}
                  className="w-full h-full object-cover hover:scale-105 transition duration-300"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=250&fit=crop'; }}
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-800 text-sm mb-1 leading-tight">{l.nama}</h3>
                <p className="text-[#e91e8c] font-semibold text-sm mb-3">{l.harga}</p>
                <button
                  onClick={() => setSelected(l)}
                  className="w-full bg-[#e91e8c] hover:bg-[#c2185b] text-white text-sm font-semibold py-2 rounded-lg transition"
                >
                  Lihat Detail
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-3">🔍</p>
            <p>Layanan tidak ditemukan</p>
          </div>
        )}
      </div>

      {/* Modal detail */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="h-48 overflow-hidden">
              <img src={selected.img} alt={selected.nama} className="w-full h-full object-cover" />
            </div>
            <div className="p-6">
              <span className="text-xs bg-[#2eaa4e]/10 text-[#2eaa4e] px-2 py-0.5 rounded-full font-medium">{selected.kategori}</span>
              <h2 className="text-xl font-bold text-gray-800 mt-2 mb-1">{selected.nama}</h2>
              <p className="text-[#e91e8c] font-bold text-lg mb-3">{selected.harga}</p>
              <p className="text-gray-500 text-sm leading-relaxed mb-5">{selected.deskripsi}</p>
              <div className="flex gap-3">
                <button
                  onClick={() => { setSelected(null); navigate('/patient-appointments'); }}
                  className="flex-1 bg-[#2eaa4e] hover:bg-[#27923f] text-white font-semibold py-2.5 rounded-xl transition"
                >
                  Buat Reservasi
                </button>
                <button
                  onClick={() => setSelected(null)}
                  className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 transition"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LayananPage;

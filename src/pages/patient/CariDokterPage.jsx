import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

/* ─── Icons ─── */
const SearchIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
  </svg>
);
const StethoscopeIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v11a3 3 0 006 0V3M3 9v6a9 9 0 0018 0V9" />
  </svg>
);
const PhoneIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21L8.5 10.5a11.042 11.042 0 005 5l1.113-1.724a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);
const CloseIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

/* ─── Skeleton Card ─── */
const SkeletonCard = () => (
  <div className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
    <div className="h-52 bg-gray-200" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="h-3 bg-gray-200 rounded w-1/2" />
      <div className="h-3 bg-gray-200 rounded w-1/3" />
      <div className="flex gap-2 pt-2">
        <div className="flex-1 h-9 bg-gray-200 rounded-lg" />
        <div className="flex-1 h-9 bg-gray-200 rounded-lg" />
      </div>
    </div>
  </div>
);

/* ─── Doctor Card ─── */
const DoctorCard = ({ doctor, onLihatProfil, onReservasi }) => {
  const [imgError, setImgError] = useState(false);
  const photoUrl = doctor.photo && !imgError
    ? `${API_URL}/uploads/${doctor.photo}`
    : null;

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col group">
      {/* Foto dokter */}
      <div className="relative h-52 bg-gradient-to-br from-green-50 to-emerald-100 overflow-hidden">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={doctor.name}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-green-200 flex items-center justify-center text-green-700 text-4xl font-bold shadow-inner">
              {doctor.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
        {/* Badge spesialisasi */}
        <div className="absolute top-3 left-3">
          <span className="bg-white/90 backdrop-blur-sm text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
            <StethoscopeIcon />
            {doctor.specialty}
          </span>
        </div>
      </div>

      {/* Info dokter */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 text-base leading-snug mb-1 line-clamp-2">
          {doctor.name}
        </h3>

        <p className="text-green-600 text-sm font-medium mb-1">{doctor.specialty}</p>

        {doctor.phone && (
          <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-3">
            <PhoneIcon />
            <span>{doctor.phone}</span>
          </div>
        )}

        {/* Tombol aksi */}
        <div className="mt-auto flex gap-2 pt-2">
          <button
            onClick={() => onLihatProfil(doctor)}
            className="flex-1 border-2 border-green-500 text-green-600 hover:bg-green-50 text-sm font-semibold py-2 rounded-xl transition-colors"
          >
            Lihat Profil
          </button>
          <button
            onClick={() => onReservasi(doctor)}
            className="flex-1 bg-green-500 hover:bg-green-600 active:bg-green-700 text-white text-sm font-semibold py-2 rounded-xl transition-colors shadow-sm"
          >
            Reservasi
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Modal Profil Dokter ─── */
const ProfilModal = ({ doctor, onClose, onReservasi }) => {
  if (!doctor) return null;
  const [imgError, setImgError] = useState(false);
  const photoUrl = doctor.photo && !imgError
    ? `${API_URL}/uploads/${doctor.photo}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
        {/* Header foto */}
        <div className="relative h-56 bg-gradient-to-br from-green-400 to-emerald-600">
          {photoUrl ? (
            <img src={photoUrl} alt={doctor.name}
              className="w-full h-full object-cover object-top opacity-80"
              onError={() => setImgError(true)} />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-28 h-28 rounded-full bg-white/30 flex items-center justify-center text-white text-5xl font-bold">
                {doctor.name.charAt(0).toUpperCase()}
              </div>
            </div>
          )}
          {/* Tombol close */}
          <button onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-colors">
            <CloseIcon />
          </button>
        </div>

        {/* Konten */}
        <div className="p-6">
          {/* Nama & spesialisasi */}
          <div className="text-center mb-5">
            <h2 className="text-xl font-bold text-gray-900 mb-1">{doctor.name}</h2>
            <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 text-sm font-medium px-3 py-1 rounded-full">
              <StethoscopeIcon />
              {doctor.specialty}
            </span>
          </div>

          {/* Detail */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center text-green-600 flex-shrink-0">
                <StethoscopeIcon />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Spesialisasi</p>
                <p className="text-sm font-semibold text-gray-800">{doctor.specialty}</p>
              </div>
            </div>

            {doctor.phone && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 flex-shrink-0">
                  <PhoneIcon />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Nomor Kontak</p>
                  <p className="text-sm font-semibold text-gray-800">{doctor.phone}</p>
                </div>
              </div>
            )}
          </div>

          {/* Tombol reservasi */}
          <button
            onClick={() => { onClose(); onReservasi(doctor); }}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-2xl transition-colors shadow-md shadow-green-200 text-sm"
          >
            📅 Buat Reservasi Sekarang
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Main CariDokterPage ─── */
const CariDokterPage = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('');
  const [profileDoctor, setProfileDoctor] = useState(null);

  /* Ambil data dokter dari API */
  const fetchDoctors = useCallback(async () => {
    try {
      const res = await api.get('/doctors');
      setDoctors(res.data.data);
    } catch {
      toast.error('Gagal memuat data dokter.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors();
    // Refresh otomatis setiap 30 detik (real-time)
    const interval = setInterval(fetchDoctors, 30000);
    return () => clearInterval(interval);
  }, [fetchDoctors]);

  /* Daftar spesialisasi unik */
  const specialties = [...new Set(doctors.map((d) => d.specialty))].sort();

  /* Filter berdasarkan search dan spesialisasi */
  const filtered = doctors.filter((d) => {
    const q = search.toLowerCase().trim();
    const matchSearch = !q ||
      d.name.toLowerCase().includes(q) ||
      d.specialty.toLowerCase().includes(q);
    const matchSpecialty = !filterSpecialty || d.specialty === filterSpecialty;
    return matchSearch && matchSpecialty;
  });

  /* Reservasi → navigasi ke halaman janji temu dengan state dokter terpilih */
  const handleReservasi = (doctor) => {
    navigate('/patient-appointments', { state: { selectedDoctor: doctor } });
  };

  return (
    <div className="min-h-screen bg-[#f5faf6]">
      {/* ─── Hero Header ─── */}
      <div className="bg-gradient-to-br from-green-500 to-emerald-600 pt-8 pb-12 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-green-100 text-sm mb-5">
            <button onClick={() => navigate('/patient-home')} className="hover:text-white transition-colors">
              🏠 Home
            </button>
            <span>›</span>
            <span className="text-white font-medium">Dokter</span>
          </nav>

          <h1 className="text-3xl font-bold text-white mb-1">Cari Dokter</h1>
          <p className="text-green-100 text-sm mb-6">
            Temukan dokter terbaik di klinik kami •{' '}
            <span className="font-semibold text-white">{doctors.length} dokter tersedia</span>
          </p>

          {/* Search bar */}
          <div className="relative max-w-lg">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400">
              <SearchIcon />
            </div>
            <input
              type="text"
              placeholder="Cari nama dokter atau spesialisasi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white rounded-2xl pl-12 pr-12 py-3.5 text-gray-700 placeholder-gray-400 shadow-lg focus:outline-none focus:ring-2 focus:ring-green-300 text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-600"
              >
                <CloseIcon />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─── Konten ─── */}
      <div className="max-w-5xl mx-auto px-4 -mt-4 pb-10">
        {/* Filter spesialisasi */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 flex flex-wrap gap-2 items-center">
          <span className="text-sm text-gray-500 font-medium mr-1">Spesialisasi:</span>
          <button
            onClick={() => setFilterSpecialty('')}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
              !filterSpecialty
                ? 'bg-green-500 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Semua
          </button>
          {specialties.map((sp) => (
            <button
              key={sp}
              onClick={() => setFilterSpecialty(filterSpecialty === sp ? '' : sp)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                filterSpecialty === sp
                  ? 'bg-green-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>

        {/* Info hasil */}
        {!loading && (
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              Menampilkan{' '}
              <span className="font-semibold text-gray-700">{filtered.length}</span>
              {' '}dokter
              {(search || filterSpecialty) && (
                <button
                  onClick={() => { setSearch(''); setFilterSpecialty(''); }}
                  className="ml-2 text-green-600 hover:underline"
                >
                  (Hapus filter)
                </button>
              )}
            </p>
            <button
              onClick={fetchDoctors}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-green-600 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </div>
        )}

        {/* Grid dokter */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <div className="text-7xl mb-4">🔍</div>
            <p className="text-lg font-semibold text-gray-600">
              {search || filterSpecialty
                ? 'Tidak ada dokter yang sesuai'
                : 'Belum ada data dokter'}
            </p>
            <p className="text-sm mt-1">
              {search && `Coba kata kunci lain selain "${search}"`}
            </p>
            {(search || filterSpecialty) && (
              <button
                onClick={() => { setSearch(''); setFilterSpecialty(''); }}
                className="mt-4 px-5 py-2 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 transition-colors"
              >
                Tampilkan semua dokter
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                onLihatProfil={setProfileDoctor}
                onReservasi={handleReservasi}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal Profil */}
      <ProfilModal
        doctor={profileDoctor}
        onClose={() => setProfileDoctor(null)}
        onReservasi={handleReservasi}
      />
    </div>
  );
};

export default CariDokterPage;

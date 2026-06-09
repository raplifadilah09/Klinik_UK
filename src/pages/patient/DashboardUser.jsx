import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import useCountUp from '../../hooks/useCountUp';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

/* ══════════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════════ */
const statusColor = (s) => {
  if (s === 'completed') return 'bg-[#2eaa4e]/10 text-[#1b7a38]';
  if (s === 'confirmed') return 'bg-blue-100 text-blue-700';
  if (s === 'cancelled') return 'bg-red-100 text-red-600';
  return 'bg-yellow-100 text-yellow-700';
};
const statusLabel = (s) => {
  if (s === 'completed') return 'Selesai';
  if (s === 'confirmed') return 'Dikonfirmasi';
  if (s === 'cancelled') return 'Dibatalkan';
  return 'Menunggu';
};

/* ── Stat number with countup ── */
const StatNumber = ({ value, suffix = '' }) => {
  const n = useCountUp(value, 1200, true);
  return <span>{n}{suffix}</span>;
};

/* ══════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════ */
const DashboardUser = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors,      setDoctors]      = useState([]);
  const [loading,      setLoading]      = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [apptRes, docRes] = await Promise.all([
        api.get('/appointments/me'),
        api.get('/doctors'),
      ]);
      setAppointments(apptRes.data.data || []);
      setDoctors(docRes.data.data || []);
    } catch {
      setAppointments([]);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const upcoming = appointments
    .filter(a => a.status !== 'cancelled' && a.status !== 'completed' && new Date(a.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const nearest  = upcoming[0];
  const featured = doctors.slice(0, 4);

  const stats = {
    total:     appointments.length,
    selesai:   appointments.filter(a => a.status === 'completed').length,
    dokter:    doctors.length,
    menunggu:  appointments.filter(a => a.status === 'pending').length,
  };

  /* layanan statis */
  const layananHighlight = [
    {
      title: 'Pemeriksaan Umum',
      desc: 'Pemeriksaan fisik menyeluruh oleh dokter umum berpengalaman.',
      to: '/patient-layanan',
      bg: 'bg-[#e8f5e9]',
      icon: (
        <svg className="w-7 h-7 text-[#2eaa4e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      title: 'Klinik Terpercaya',
      desc: 'Fasilitas modern, tenaga medis bersertifikat dan berpengalaman.',
      to: '/patient-layanan',
      bg: 'bg-[#e3f2fd]',
      icon: (
        <svg className="w-7 h-7 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      title: 'Dokter Spesialis',
      desc: 'Konsultasi dengan dokter spesialis di berbagai bidang kesehatan.',
      to: '/patient-cari-dokter',
      bg: 'bg-[#fce4ec]',
      icon: (
        <svg className="w-7 h-7 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-white pb-20 md:pb-0">

      {/* ══════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#e8f5e9]" style={{ minHeight: 480 }}>
        {/* Foto background kanan */}
        <div className="absolute right-0 top-0 h-full w-1/2 hidden md:block">
          <img
            src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800&h=600&fit=crop&q=80"
            alt="Dokter"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#e8f5e9]/60 to-[#e8f5e9]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 md:px-10 pt-14 pb-20 md:pt-20 md:pb-28">
          {/* Greeting badge */}
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-1.5 shadow-sm mb-6">
            <div className="w-2 h-2 rounded-full bg-[#2eaa4e] animate-pulse" />
            <span className="text-xs font-semibold text-[#2eaa4e]">
              Halo, {user?.name?.split(' ')[0] ?? 'Pasien'} — Selamat datang
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-4 max-w-lg">
            Layanan Kesehatan{' '}
            <span className="text-[#2eaa4e] relative">
              Terpercaya
              <svg className="absolute -bottom-1 left-0 w-full" height="6" viewBox="0 0 200 6" fill="none">
                <path d="M0 5 Q50 0 100 4 Q150 8 200 3" stroke="#2eaa4e" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
              </svg>
            </span>
          </h1>
          <p className="text-gray-500 text-sm md:text-base mb-8 max-w-sm leading-relaxed">
            Reservasi dokter online kapan saja, rekam medis digital, dan layanan kesehatan lengkap di satu tempat.
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <Link to="/patient-appointments"
              className="inline-flex items-center gap-2 bg-[#2eaa4e] hover:bg-[#27923f] text-white font-bold px-6 py-3 rounded-full text-sm shadow-md shadow-green-200 transition-all">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Buat Reservasi
            </Link>
            <Link to="/patient-cari-dokter"
              className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 font-semibold px-6 py-3 rounded-full text-sm border border-gray-200 transition-all">
              Cari Dokter
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-6 mt-10 flex-wrap">
            {[
              { label: 'Dokter', value: stats.dokter, suffix: '+' },
              { label: 'Kunjungan Saya', value: stats.total, suffix: '' },
              { label: 'Selesai', value: stats.selesai, suffix: '' },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2">
                <span className="text-2xl font-extrabold text-gray-800">
                  <StatNumber value={s.value} suffix={s.suffix} />
                </span>
                <span className="text-xs text-gray-500 leading-tight">{s.label}</span>
                <div className="w-px h-6 bg-gray-200 last:hidden ml-2" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          "APA YANG ANDA CARI?" SECTION
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-800">Apa yang Anda Cari?</h2>
            <p className="text-gray-400 text-sm mt-2 max-w-md mx-auto">
              Temukan layanan kesehatan yang Anda butuhkan dengan mudah dan cepat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {layananHighlight.map((l) => (
              <Link key={l.title} to={l.to}
                className="group bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className={`w-14 h-14 rounded-2xl ${l.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  {l.icon}
                </div>
                <h3 className="font-bold text-gray-800 mb-2">{l.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-3">{l.desc}</p>
                <span className="text-[#2eaa4e] text-sm font-semibold group-hover:underline">
                  Selengkapnya →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          RESERVASI TERDEKAT (kalau ada)
      ══════════════════════════════════════════ */}
      {!loading && nearest && (
        <section className="px-4 pb-4">
          <div className="max-w-5xl mx-auto">
            <div className="bg-gradient-to-r from-[#2eaa4e] to-[#1b7d38] rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg shadow-green-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white font-extrabold text-lg flex-shrink-0">
                  {nearest.doctor?.name?.charAt(0)}
                </div>
                <div>
                  <p className="text-white/70 text-xs font-semibold uppercase tracking-wide mb-0.5">Reservasi Terdekat</p>
                  <p className="text-white font-bold">{nearest.doctor?.name}</p>
                  <p className="text-green-200 text-xs">{nearest.doctor?.specialty}</p>
                  <p className="text-white text-xs mt-1 font-medium">
                    {new Date(nearest.date).toLocaleDateString('id-ID', {
                      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {statusLabel(nearest.status)}
                </span>
                <Link to="/patient-appointments"
                  className="bg-white text-[#2eaa4e] font-bold text-sm px-4 py-2 rounded-full hover:bg-green-50 transition-colors">
                  Detail
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════
          DOKTER SECTION (referensi: "Empower Your Life")
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 bg-[#f5faf6]">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
            <div>
              <p className="text-[#2eaa4e] text-sm font-semibold mb-1">Tim Dokter Kami</p>
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-800 leading-snug">
                Percayakan Kesehatan Anda<br className="hidden md:block" />
                <span className="text-[#2eaa4e]"> Kepada Ahlinya</span>
              </h2>
            </div>
            <Link to="/patient-cari-dokter"
              className="text-sm text-[#2eaa4e] font-semibold hover:underline flex items-center gap-1">
              Lihat semua
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="bg-white rounded-2xl animate-pulse overflow-hidden">
                  <div className="h-44 bg-gray-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">Belum ada data dokter.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featured.map((doc) => {
                const photoUrl = doc.photo ? `${API_URL}/uploads/${doc.photo}` : null;
                return (
                  <div key={doc.id}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group cursor-pointer"
                    onClick={() => navigate('/patient-cari-dokter')}>
                    {/* Foto */}
                    <div className="relative h-44 bg-gradient-to-br from-green-50 to-emerald-100 overflow-hidden">
                      {photoUrl ? (
                        <img src={photoUrl} alt={doc.name}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => { e.target.style.display = 'none'; }} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="w-20 h-20 rounded-full bg-[#2eaa4e]/20 flex items-center justify-center text-[#2eaa4e] font-extrabold text-3xl">
                            {doc.name.charAt(0)}
                          </div>
                        </div>
                      )}
                      {/* Overlay nama spesialisasi */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/40 to-transparent p-3">
                        <span className="text-white text-xs font-semibold bg-[#2eaa4e]/80 px-2 py-0.5 rounded-full">
                          {doc.specialty}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="font-bold text-gray-800 text-sm truncate">{doc.name}</p>
                      <p className="text-[#2eaa4e] text-xs font-medium mt-0.5">{doc.specialty}</p>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate('/patient-appointments', { state: { selectedDoctor: doc } }); }}
                        className="mt-3 w-full text-xs font-bold text-[#2eaa4e] border border-[#2eaa4e] py-1.5 rounded-lg hover:bg-[#2eaa4e] hover:text-white transition-colors">
                        Reservasi
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          LAYANAN UNGGULAN (referensi: "Best Services")
      ══════════════════════════════════════════ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Kiri: teks */}
            <div>
              <p className="text-[#2eaa4e] text-sm font-semibold mb-2">Layanan Unggulan</p>
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-800 mb-4 leading-snug">
                Layanan Terbaik untuk<br />Kesehatan Anda
              </h2>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">
                Kami menyediakan berbagai layanan medis berkualitas tinggi dengan tenaga profesional dan peralatan modern.
              </p>
              <Link to="/patient-layanan"
                className="inline-flex items-center gap-2 bg-[#2eaa4e] hover:bg-[#27923f] text-white font-bold px-6 py-3 rounded-full text-sm transition-all shadow-md shadow-green-100">
                Lihat Semua Layanan
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            {/* Kanan: 2x2 grid layanan */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { title: 'Reservasi Online', desc: 'Buat janji temu kapan saja tanpa antri', bg: 'bg-[#e8f5e9]', to: '/patient-appointments' },
                { title: 'Rekam Medis Digital', desc: 'Akses riwayat kesehatan Anda dengan mudah', bg: 'bg-[#e3f2fd]', to: '/patient-medical-records' },
                { title: 'Konsultasi Dokter', desc: 'Pilih dokter spesialis sesuai kebutuhan', bg: 'bg-[#fce4ec]', to: '/patient-cari-dokter' },
                { title: 'Testimoni Pasien', desc: 'Cerita nyata dari pasien yang puas', bg: 'bg-[#fff8e1]', to: '/patient-testimoni' },
              ].map((s) => (
                <Link key={s.title} to={s.to}
                  className={`${s.bg} rounded-2xl p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group`}>
                  <h3 className="font-bold text-gray-800 text-sm mb-1 group-hover:text-[#2eaa4e] transition-colors">{s.title}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed">{s.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          RIWAYAT RESERVASI (bawah)
      ══════════════════════════════════════════ */}
      <section className="py-12 px-4 bg-[#f5faf6]">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
            <h2 className="text-xl font-extrabold text-gray-800">Riwayat Reservasi Saya</h2>
            <Link to="/patient-appointments"
              className="text-sm text-[#2eaa4e] font-semibold hover:underline">
              Lihat semua →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="animate-pulse h-16 bg-white rounded-2xl" />)}
            </div>
          ) : appointments.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center">
              <div className="w-16 h-16 bg-[#e8f5e9] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#2eaa4e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-gray-500 font-medium mb-1">Belum ada riwayat reservasi</p>
              <p className="text-gray-400 text-sm mb-4">Buat reservasi pertama Anda sekarang</p>
              <Link to="/patient-appointments"
                className="inline-block bg-[#2eaa4e] text-white text-sm font-bold px-6 py-2.5 rounded-full hover:bg-[#27923f] transition-all">
                Buat Reservasi
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
              {appointments.slice(0, 5).map((a) => (
                <div key={a.id}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/70 transition-colors">
                  {/* Avatar dokter */}
                  <div className="w-10 h-10 rounded-xl bg-[#2eaa4e]/10 flex items-center justify-center text-[#2eaa4e] font-extrabold text-base flex-shrink-0">
                    {a.doctor?.name?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-800 text-sm truncate">{a.doctor?.name}</p>
                    <p className="text-xs text-gray-400">{a.doctor?.specialty}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-gray-500 mb-1">
                      {new Date(a.date).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </p>
                    <span className={`text-xs font-bold px-3 py-0.5 rounded-full ${statusColor(a.status)}`}>
                      {statusLabel(a.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

    </div>
  );
};

export default DashboardUser;

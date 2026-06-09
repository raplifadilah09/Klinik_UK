import { useEffect, useState, useCallback } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Filler, Tooltip, Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useCountUp from '../hooks/useCountUp';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

/* ════════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════════ */
const fmtTime = (d) =>
  new Date(d).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

const STATUS_STYLE = {
  pending:   { label: 'Menunggu',     bar: 'bg-yellow-400', pill: 'bg-yellow-100 text-yellow-700' },
  confirmed: { label: 'Dikonfirmasi', bar: 'bg-blue-400',   pill: 'bg-blue-100 text-blue-700'   },
  completed: { label: 'Selesai',      bar: 'bg-[#2eaa4e]',  pill: 'bg-[#2eaa4e]/10 text-[#1b7a38]' },
  cancelled: { label: 'Dibatalkan',   bar: 'bg-red-400',    pill: 'bg-red-100 text-red-600'     },
};

/* ════════════════════════════════════════════════
   SUB-COMPONENTS
════════════════════════════════════════════════ */

/* ── Animated stat card ── */
const StatCard = ({ label, value, sub, gradient, icon }) => {
  const animated = useCountUp(value, 1000, true);
  return (
    <div className={`rounded-2xl p-5 text-white shadow-sm flex flex-col justify-between min-h-[120px] ${gradient}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-3xl font-extrabold leading-none">{animated}</p>
          <p className="text-sm font-semibold mt-1 opacity-90">{label}</p>
          {sub && <p className="text-xs opacity-60 mt-0.5">{sub}</p>}
        </div>
        <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
      </div>
    </div>
  );
};

/* ── Progress row ── */
const ProgressRow = ({ label, value, max, barColor }) => {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="text-gray-600 font-medium">{label}</span>
        <span className="text-gray-400 font-semibold">{pct}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

/* ── Appointment row card (referensi: activity row) ── */
const ApptRow = ({ appt, rank }) => {
  const s = STATUS_STYLE[appt.status] ?? STATUS_STYLE.pending;
  const gradients = [
    'from-[#c8f5d2] to-[#2eaa4e]',
    'from-[#a8e6c0] to-[#27923f]',
    'from-[#1b6e35] to-[#0d3d1c]',
  ];
  const g = gradients[rank % 3];

  return (
    <div className={`bg-gradient-to-r ${g} rounded-2xl p-4 text-white`}>
      <div className="flex items-center justify-between gap-4">
        {/* Tanggal kotak */}
        <div className="flex-shrink-0 text-center w-14">
          <p className="text-xs font-semibold opacity-75 uppercase">
            {new Date(appt.date).toLocaleDateString('id-ID', { weekday: 'short' })}
          </p>
          <p className="text-2xl font-extrabold leading-none">
            {new Date(appt.date).getDate()}
          </p>
        </div>

        {/* Info tengah */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold opacity-70 uppercase tracking-wide">Pasien</p>
          <p className="font-bold truncate">{appt.patient?.user?.name ?? '-'}</p>
          <div className="flex items-center gap-3 mt-1 text-xs opacity-80">
            <span>Dokter: {appt.doctor?.name ?? '-'}</span>
          </div>
        </div>

        {/* Waktu + status */}
        <div className="flex-shrink-0 text-right">
          <p className="text-sm font-bold">{fmtTime(appt.date)}</p>
          <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full mt-1 inline-block">
            {s.label}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ── Schedule item ── */
const ScheduleItem = ({ appt }) => {
  const s = STATUS_STYLE[appt.status] ?? STATUS_STYLE.pending;
  return (
    <div className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-0">
      {/* avatar inisial */}
      <div className="w-9 h-9 rounded-xl bg-[#2eaa4e]/10 flex items-center justify-center text-[#2eaa4e] font-bold text-sm flex-shrink-0">
        {appt.doctor?.name?.charAt(0) ?? 'D'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate">
          {appt.patient?.user?.name ?? '-'}
        </p>
        <p className="text-xs text-gray-400 truncate">{appt.doctor?.name ?? '-'} · {appt.doctor?.specialty ?? ''}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-xs font-bold text-gray-700">{fmtTime(appt.date)}</p>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5 inline-block ${s.pill}`}>
          {s.label}
        </span>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════
   MAIN PAGE
════════════════════════════════════════════════ */
const DashboardPage = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [chartData,    setChartData]    = useState([]);
  const [monthlyData,  setMonthlyData]  = useState([]);
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, completed: 0, pending: 0, cancelled: 0 });
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [chartRes, monthlyRes, patientsRes, doctorsRes, apptRes] = await Promise.all([
        api.get('/charts/appointments-per-doctor'),
        api.get('/charts/monthly-appointments'),
        api.get('/patients'),
        api.get('/doctors'),
        api.get('/appointments'),
      ]);
      const appts = apptRes.data.data ?? [];
      setAppointments(appts);
      setChartData(chartRes.data.data ?? []);
      setMonthlyData(monthlyRes.data.data ?? []);
      setStats({
        patients:     patientsRes.data.data?.length ?? 0,
        doctors:      doctorsRes.data.data?.length  ?? 0,
        appointments: appts.length,
        completed:    appts.filter(a => a.status === 'completed').length,
        pending:      appts.filter(a => a.status === 'pending').length,
        cancelled:    appts.filter(a => a.status === 'cancelled').length,
      });
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  /* ── Recent + upcoming ── */
  const upcoming = [...appointments]
    .filter(a => new Date(a.date) >= new Date() && a.status !== 'cancelled')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const recentTop3 = [...appointments]
    .sort((a, b) => new Date(b.createdAt ?? b.date) - new Date(a.createdAt ?? a.date))
    .slice(0, 3);

  /* ── Line chart (monthly) ── */
  const months = monthlyData.map(d => {
    const [y, m] = d.month.split('-');
    return new Date(y, m - 1).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
  });

  const lineData = {
    labels: months.length ? months : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
    datasets: [{
      label: 'Janji Temu',
      data: monthlyData.length ? monthlyData.map(d => Number(d.total)) : [0, 0, 0, 0, 0, 0],
      borderColor: '#2eaa4e',
      backgroundColor: 'rgba(46,170,78,0.12)',
      borderWidth: 2.5,
      fill: true,
      tension: 0.45,
      pointBackgroundColor: '#2eaa4e',
      pointRadius: 4,
      pointHoverRadius: 6,
    }],
  };

  const lineOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11 } }, grid: { color: '#f3f4f6' } },
    },
  };

  /* ── Top doctors by appointments ── */
  const topDoctors = [...chartData]
    .sort((a, b) => Number(b.total_appointments) - Number(a.total_appointments))
    .slice(0, 4);

  const maxAppt = topDoctors[0] ? Number(topDoctors[0].total_appointments) : 1;

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2eaa4e]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ══ HEADER ══ */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800 leading-tight">
            Dashboard Klinik
          </h2>
          <p className="text-gray-400 text-sm mt-0.5">Pantau aktivitas klinik hari ini</p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-xs text-gray-400">{today}</p>
          <button onClick={fetchAll}
            className="mt-1 flex items-center gap-1.5 text-xs text-[#2eaa4e] hover:underline ml-auto">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* ══ ROW 1 — Stat cards (4 kolom) ══ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Pasien" value={stats.patients}
          gradient="bg-gradient-to-br from-[#c8f5d2] to-[#2eaa4e]"
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <StatCard
          label="Total Dokter" value={stats.doctors}
          gradient="bg-gradient-to-br from-[#a8e6c0] to-[#27923f]"
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v11a3 3 0 006 0V3M3 9v6a9 9 0 0018 0V9" /></svg>}
        />
        <StatCard
          label="Total Janji Temu" value={stats.appointments}
          gradient="bg-gradient-to-br from-[#1b9d4c] to-[#0d5c2a]"
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
        />
        <StatCard
          label="Selesai" value={stats.completed}
          sub={`${stats.pending} menunggu`}
          gradient="bg-gradient-to-br from-[#1b6e35] to-[#0d3d1c]"
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
      </div>

      {/* ══ ROW 2 — Activity cards + Statistics ══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Kiri: 3 activity cards (referensi: Mon 18, Tue 19, Tue 20) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-base font-bold text-gray-800">Janji Temu Terbaru</h3>
            <span className="text-xs text-gray-400">{recentTop3.length} entri</span>
          </div>
          {recentTop3.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400 text-sm">
              Belum ada janji temu
            </div>
          ) : (
            recentTop3.map((a, i) => <ApptRow key={a.id} appt={a} rank={i} />)
          )}
        </div>

        {/* Kanan: Statistics panel */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-800">Statistik</h3>
            <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
              {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
            </span>
          </div>

          {/* Mini donut visual */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 36 36" className="w-28 h-28 -rotate-90">
                {/* track */}
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3.5" />
                {/* selesai */}
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#2eaa4e" strokeWidth="3.5"
                  strokeDasharray={`${stats.appointments > 0 ? (stats.completed / stats.appointments) * 100 : 0} 100`}
                  strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-xl font-extrabold text-gray-800">{stats.appointments}</p>
                <p className="text-[10px] text-gray-400 font-medium">Total</p>
              </div>
            </div>
          </div>

          {/* Progress bars */}
          <div className="space-y-4">
            <ProgressRow
              label="Selesai"
              value={stats.completed}
              max={stats.appointments || 1}
              barColor="bg-[#2eaa4e]"
            />
            <ProgressRow
              label="Dikonfirmasi"
              value={stats.appointments - stats.completed - stats.pending - stats.cancelled}
              max={stats.appointments || 1}
              barColor="bg-blue-400"
            />
            <ProgressRow
              label="Menunggu"
              value={stats.pending}
              max={stats.appointments || 1}
              barColor="bg-yellow-400"
            />
            <ProgressRow
              label="Dibatalkan"
              value={stats.cancelled}
              max={stats.appointments || 1}
              barColor="bg-red-400"
            />
          </div>
        </div>
      </div>

      {/* ══ ROW 3 — Line chart + Upcoming Schedule ══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Line chart monthly */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-gray-800">Tren Janji Temu</h3>
              <p className="text-xs text-gray-400 mt-0.5">6 bulan terakhir</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#2eaa4e] font-semibold bg-[#2eaa4e]/8 px-3 py-1.5 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-[#2eaa4e]" />
              Janji Temu
            </div>
          </div>
          <Line data={lineData} options={lineOptions} />
        </div>

        {/* Upcoming schedule */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-gray-800">Jadwal Berikutnya</h3>
            <span className="text-xs text-gray-400">{upcoming.length} jadwal</span>
          </div>

          <div className="flex-1 overflow-y-auto">
            {upcoming.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-10 text-gray-300">
                <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-gray-400">Tidak ada jadwal</p>
              </div>
            ) : (
              upcoming.map(a => <ScheduleItem key={a.id} appt={a} />)
            )}
          </div>

          {upcoming.length > 0 && (
            <button
              className="mt-4 w-full py-2.5 rounded-xl font-bold text-white text-sm"
              style={{ background: 'linear-gradient(135deg, #2eaa4e 0%, #48d06a 100%)' }}
              onClick={() => window.location.href = '/appointments'}
            >
              Lihat Semua Jadwal
            </button>
          )}
        </div>
      </div>

      {/* ══ ROW 4 — Top doctors progress ══ */}
      {topDoctors.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-gray-800">Performa Dokter</h3>
              <p className="text-xs text-gray-400 mt-0.5">Berdasarkan total janji temu</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {topDoctors.map((d, i) => (
              <div key={d.id} className="flex items-center gap-4">
                {/* Rank avatar */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-white flex-shrink-0 text-sm
                  ${i === 0 ? 'bg-gradient-to-br from-[#c8f5d2] to-[#2eaa4e]' :
                    i === 1 ? 'bg-gradient-to-br from-[#a8e6c0] to-[#27923f]' :
                    i === 2 ? 'bg-gradient-to-br from-[#1b9d4c] to-[#0d5c2a]' :
                              'bg-gradient-to-br from-[#1b6e35] to-[#0d3d1c]'}`}>
                  {d.doctor_name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between mb-1.5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{d.doctor_name}</p>
                      <p className="text-xs text-gray-400">{d.specialty}</p>
                    </div>
                    <span className="text-sm font-bold text-[#2eaa4e] flex-shrink-0 ml-2">
                      {d.total_appointments}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2eaa4e] to-[#48d06a] transition-all duration-700"
                      style={{ width: `${Math.round((Number(d.total_appointments) / maxAppt) * 100)}%` }}
                    />
                  </div>
                  <div className="flex gap-3 mt-1.5 text-[10px] text-gray-400">
                    <span className="text-[#2eaa4e] font-semibold">{d.completed} selesai</span>
                    <span>{d.pending} menunggu</span>
                    <span className="text-red-400">{d.cancelled} batal</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default DashboardPage;

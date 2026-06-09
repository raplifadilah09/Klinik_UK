import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

/* ─── Status config ──────────────────────────────────────── */
const STATUS_CONFIG = {
  completed:   { label: 'Succeed',     bg: 'bg-[#1b9d4c]',    text: 'text-white' },
  confirmed:   { label: 'Confirmed',   bg: 'bg-blue-500',     text: 'text-white' },
  rescheduled: { label: 'Rescheduled', bg: 'bg-gray-500',     text: 'text-white' },
  cancelled:   { label: 'Cancelled',   bg: 'bg-red-400',      text: 'text-white' },
  pending:     { label: 'Pending',     bg: 'bg-yellow-400',   text: 'text-white' },
};

const getStatus = (status) =>
  STATUS_CONFIG[status] ?? { label: status, bg: 'bg-gray-400', text: 'text-white' };

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const FILTER_OPTIONS = [
  { value: 'all',         label: 'Semua Pasien' },
  { value: 'completed',   label: 'Succeed' },
  { value: 'confirmed',   label: 'Confirmed' },
  { value: 'rescheduled', label: 'Rescheduled' },
  { value: 'cancelled',   label: 'Cancelled' },
  { value: 'pending',     label: 'Pending' },
];

/* ─── Modal Invoice ──────────────────────────────────────── */
const InvoiceModal = ({ record, patient, onClose }) => {
  if (!record) return null;
  const appt = record.appointment;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#2eaa4e]/10 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-[#2eaa4e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-base">Invoice Rekam Medis</h3>
              <p className="text-xs text-gray-400">#{record.id?.toString().padStart(6, '0')}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Rows */}
        {[
          { label: 'Pasien',      value: patient?.user?.name ?? '-' },
          { label: 'Dokter',      value: record.doctor?.name ?? '-' },
          { label: 'Spesialisasi',value: record.doctor?.specialty ?? '-' },
          { label: 'Tanggal',     value: formatDate(appt?.date ?? record.createdAt) },
          { label: 'Keluhan',     value: appt?.notes ?? '-' },
          { label: 'Diagnosis',   value: record.diagnosis ?? '-' },
          { label: 'Penanganan',  value: record.treatment ?? '-' },
          { label: 'Status',      value: appt?.status ?? '-' },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between py-2.5 border-b border-gray-50 last:border-0">
            <span className="text-sm text-gray-500 font-medium w-32 flex-shrink-0">{label}</span>
            <span className="text-sm text-gray-800 text-right">{value}</span>
          </div>
        ))}

        <button
          onClick={() => window.print()}
          className="w-full mt-5 bg-[#2eaa4e] hover:bg-[#27923f] text-white py-2.5 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Cetak Invoice
        </button>
      </div>
    </div>
  );
};

/* ─── Card per rekam medis ───────────────────────────────── */
const RecordCard = ({ record, patient, onInvoice, onRebook }) => {
  const appt = record.appointment;
  const status = getStatus(appt?.status ?? 'pending');

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
      {/* Body */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-3">
            {/* Pasien */}
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">Pasien</p>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-sm font-semibold text-gray-800">{patient?.user?.name ?? '-'}</span>
              </div>
            </div>
            {/* Dokter */}
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">Dokter</p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#2eaa4e]/15 flex items-center justify-center text-[#2eaa4e] font-bold text-xs flex-shrink-0">
                  {record.doctor?.name?.charAt(0) ?? 'D'}
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-800">{record.doctor?.name ?? '-'}</span>
                  {record.doctor?.specialty && (
                    <span className="ml-1.5 text-xs text-gray-400">— {record.doctor.specialty}</span>
                  )}
                </div>
              </div>
            </div>
            {/* Klinik */}
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">Klinik</p>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded border border-gray-300 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Klinik Kesehatan</span>
              </div>
            </div>
            {/* Diagnosis / Penanganan kalau ada */}
            {record.diagnosis && (
              <div className="mt-1 px-3 py-2 bg-[#2eaa4e]/8 rounded-xl border border-[#2eaa4e]/20">
                <p className="text-xs text-gray-400 font-medium">Diagnosis</p>
                <p className="text-sm text-[#1b9d4c] font-medium mt-0.5">{record.diagnosis}</p>
                {record.treatment && (
                  <>
                    <p className="text-xs text-gray-400 font-medium mt-2">Penanganan</p>
                    <p className="text-xs text-gray-600 mt-0.5">{record.treatment}</p>
                  </>
                )}
              </div>
            )}
          </div>
          {/* Badge status */}
          <span className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold ${status.bg} ${status.text} mt-0.5`}>
            {status.label}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
        <span className="text-xs text-gray-500">
          {formatDate(appt?.date ?? record.createdAt)}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => onInvoice(record)}
            className="px-4 py-1.5 border border-gray-300 rounded-full text-xs font-semibold text-gray-700 hover:bg-white transition"
          >
            Lihat Invoice
          </button>
          <button
            onClick={() => onRebook(record)}
            className="px-4 py-1.5 bg-[#e91e8c] hover:bg-[#c2185b] rounded-full text-xs font-bold text-white transition"
          >
            Reservasi kembali
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Main Page ──────────────────────────────────────────── */
const MyMedicalRecords = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords]     = useState([]);
  const [patient, setPatient]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');
  const [invoiceRecord, setInvoiceRecord] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);

  /* ── Fetch data ── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, profRes] = await Promise.all([
        api.get('/medical-records/me'),
        api.get('/patients/me'),
      ]);
      setRecords(recRes.data.data ?? []);
      setPatient(profRes.data.data ?? null);
    } catch {
      toast.error('Gagal memuat riwayat medis.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Polling setiap 30 detik untuk real-time
    const interval = setInterval(fetchData, 30_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  /* ── Filter ── */
  const filtered = records.filter((r) => {
    if (filter === 'all') return true;
    return (r.appointment?.status ?? 'pending') === filter;
  });

  /* ── Rebook ── */
  const handleRebook = (record) => {
    navigate('/patient-appointments', {
      state: { selectedDoctor: record.doctor },
    });
  };

  const activeLabel = FILTER_OPTIONS.find((o) => o.value === filter)?.label ?? 'Semua Pasien';

  return (
    <>
      {/* ── Header hijau ── */}
      <div className="bg-[#2eaa4e] pt-6 pb-20 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
            {patient?.photo ? (
              <img
                src={`${process.env.REACT_APP_API_URL?.replace('/api', '')}/uploads/${patient.photo}`}
                alt="foto"
                className="w-12 h-12 rounded-full object-cover border-2 border-white/40"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-xl">
                {(patient?.user?.name ?? user?.name)?.charAt(0)?.toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-white font-bold text-xl leading-tight">
                {patient?.user?.name ?? user?.name}
              </h1>
              <p className="text-white/75 text-sm">No RM: TJR-{String(patient?.id ?? 0).padStart(8, '0')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Konten ── */}
      <div className="max-w-2xl mx-auto px-4 -mt-14 pb-10">

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: 'Total', value: records.length, color: 'text-[#2eaa4e]' },
            { label: 'Selesai', value: records.filter(r => r.appointment?.status === 'completed').length, color: 'text-blue-500' },
            { label: 'Pending', value: records.filter(r => (r.appointment?.status ?? 'pending') === 'pending').length, color: 'text-yellow-500' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl shadow-sm p-3 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{loading ? '—' : s.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter dropdown */}
        <div className="bg-white rounded-2xl shadow-sm px-5 py-3 mb-5 relative">
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="w-full flex items-center justify-between gap-2 text-sm text-gray-700 font-medium"
          >
            <div className="flex items-center gap-2">
              {/* funnel icon */}
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
              </svg>
              <span>{activeLabel}</span>
            </div>
            <svg className={`w-4 h-4 text-gray-400 transition-transform ${filterOpen ? 'rotate-180' : ''}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {filterOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-gray-100 z-20 py-1 overflow-hidden">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { setFilter(opt.value); setFilterOpen(false); }}
                  className={`w-full text-left px-5 py-2.5 text-sm transition-colors ${
                    filter === opt.value
                      ? 'bg-[#2eaa4e]/10 text-[#2eaa4e] font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Card list */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm p-5 animate-pulse">
                <div className="h-4 bg-gray-100 rounded w-1/3 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-1/2 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-2/5" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm text-center py-16">
            <p className="text-5xl mb-3">📋</p>
            <p className="text-gray-500 font-medium">Tidak ada riwayat medis</p>
            <p className="text-gray-400 text-sm mt-1">
              {filter !== 'all' ? 'Coba ganti filter' : 'Belum ada rekam medis tersimpan'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((record) => (
              <RecordCard
                key={record.id}
                record={record}
                patient={patient}
                onInvoice={setInvoiceRecord}
                onRebook={handleRebook}
              />
            ))}
          </div>
        )}

        {/* Refresh button */}
        {!loading && (
          <div className="text-center mt-6">
            <button
              onClick={fetchData}
              className="inline-flex items-center gap-2 text-sm text-[#2eaa4e] hover:underline font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh data
            </button>
          </div>
        )}
      </div>

      {/* Close filter on outside click */}
      {filterOpen && (
        <div className="fixed inset-0 z-10" onClick={() => setFilterOpen(false)} />
      )}

      {/* Invoice modal */}
      {invoiceRecord && (
        <InvoiceModal
          record={invoiceRecord}
          patient={patient}
          onClose={() => setInvoiceRecord(null)}
        />
      )}
    </>
  );
};

export default MyMedicalRecords;

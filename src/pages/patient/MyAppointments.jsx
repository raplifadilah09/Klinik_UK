import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const statusColor = (s) => {
  if (s === 'completed') return 'bg-green-100 text-green-700';
  if (s === 'confirmed') return 'bg-blue-100 text-blue-700';
  if (s === 'cancelled') return 'bg-red-100 text-red-700';
  return 'bg-yellow-100 text-yellow-700';
};
const statusLabel = (s) => {
  if (s === 'completed') return 'Selesai';
  if (s === 'confirmed') return 'Dikonfirmasi';
  if (s === 'cancelled') return 'Dibatalkan';
  return 'Menunggu';
};

const TABS = ['Semua', 'Menunggu', 'Dikonfirmasi', 'Selesai', 'Dibatalkan'];

const MyAppointments = () => {
  const location = useLocation();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [patientId, setPatientId] = useState(null);
  const [form, setForm] = useState({ doctor_id: '', date: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('Semua');

  useEffect(() => { fetchAll(); }, []);

  // Jika datang dari halaman Cari Dokter, langsung buka form dengan dokter terpilih
  useEffect(() => {
    if (location.state?.selectedDoctor) {
      const doc = location.state.selectedDoctor;
      setForm((prev) => ({ ...prev, doctor_id: String(doc.id) }));
      setShowForm(true);
      // Bersihkan state agar tidak re-trigger saat kembali
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const fetchAll = async () => {
    try {
      const [apptRes, docRes, profileRes] = await Promise.all([
        api.get('/appointments/me'),
        api.get('/doctors'),
        api.get('/patients/me'),
      ]);
      setAppointments(apptRes.data.data || []);
      setDoctors(docRes.data.data || []);
      setPatientId(profileRes.data.data?.id);
    } catch { toast.error('Gagal memuat data.'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.doctor_id || !form.date) { toast.error('Dokter dan tanggal wajib dipilih.'); return; }
    setSubmitting(true);
    try {
      await api.post('/appointments', {
        patient_id: patientId,
        doctor_id: parseInt(form.doctor_id),
        date: form.date,
        notes: form.notes,
      });
      toast.success('Janji temu berhasil dibuat.');
      setShowForm(false);
      setForm({ doctor_id: '', date: '', notes: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal membuat janji temu.');
    } finally { setSubmitting(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Batalkan janji temu ini?')) return;
    try {
      await api.put(`/appointments/${id}/status`, { status: 'cancelled' });
      toast.success('Janji temu dibatalkan.');
      fetchAll();
    } catch { toast.error('Gagal membatalkan.'); }
  };

  const filtered = appointments.filter((a) => {
    if (activeTab === 'Semua') return true;
    if (activeTab === 'Menunggu') return a.status === 'pending';
    if (activeTab === 'Dikonfirmasi') return a.status === 'confirmed';
    if (activeTab === 'Selesai') return a.status === 'completed';
    if (activeTab === 'Dibatalkan') return a.status === 'cancelled';
    return true;
  });

  const minDate = new Date().toISOString().slice(0, 16);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Reservasi</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#e91e8c] hover:bg-[#c2185b] text-white px-5 py-2.5 rounded-full text-sm font-semibold transition shadow"
        >
          {showForm ? '✕ Tutup' : '+ Buat Reservasi'}
        </button>
      </div>

      {/* Form buat janji */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border-t-4 border-[#2eaa4e]">
          <h3 className="text-base font-bold text-gray-800 mb-5">Buat Reservasi Baru</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Pilih Dokter</label>
              <select
                value={form.doctor_id}
                onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2eaa4e] focus:border-transparent"
                required
              >
                <option value="">-- Pilih Dokter --</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Tanggal & Waktu</label>
              <input
                type="datetime-local"
                value={form.date}
                min={minDate}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2eaa4e] focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Keluhan</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Ceritakan keluhan Anda..."
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2eaa4e] focus:border-transparent resize-none"
              />
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#2eaa4e] hover:bg-[#27923f] text-white px-6 py-2.5 rounded-full text-sm font-semibold transition disabled:opacity-50"
              >
                {submitting ? 'Menyimpan...' : 'Buat Janji'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2.5 border border-gray-200 rounded-full text-gray-500 hover:bg-gray-50 text-sm transition"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3.5 text-sm font-medium whitespace-nowrap transition border-b-2 ${
                activeTab === tab
                  ? 'border-[#2eaa4e] text-[#2eaa4e]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-300">
              <p className="text-5xl mb-3">📭</p>
              <p className="text-gray-400">Tidak ada janji temu</p>
              <button onClick={() => setShowForm(true)} className="text-[#e91e8c] text-sm hover:underline mt-2 font-medium">
                Buat reservasi sekarang →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((a) => (
                <div key={a.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-sm transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-[#2eaa4e]/10 flex items-center justify-center text-[#2eaa4e] font-bold text-sm flex-shrink-0">
                        {a.doctor?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{a.doctor?.name}</p>
                        <p className="text-xs text-gray-400">{a.doctor?.specialty}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(a.date).toLocaleDateString('id-ID', {
                            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                        {a.notes && <p className="text-xs text-gray-400 mt-0.5">{a.notes}</p>}
                        {a.medicalRecord?.diagnosis && (
                          <p className="text-xs text-green-600 mt-0.5 font-medium">Diagnosis: {a.medicalRecord.diagnosis}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor(a.status)}`}>
                        {statusLabel(a.status)}
                      </span>
                      {(a.status === 'pending' || a.status === 'confirmed') && (
                        <button
                          onClick={() => handleCancel(a.id)}
                          className="text-xs text-red-400 hover:text-red-600 hover:underline"
                        >
                          Batalkan
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyAppointments;

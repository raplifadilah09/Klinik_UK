import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';

const ReportsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await api.get('/appointments');
        setAppointments(res.data.data);
      } catch {
        toast.error('Gagal memuat data laporan.');
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const handleExportXlsx = async () => {
    setExporting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/reports/appointments/xlsx`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Export gagal');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan-janji-temu-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('File Excel berhasil diunduh!');
    } catch (error) {
      toast.error('Gagal mengekspor data.');
    } finally {
      setExporting(false);
    }
  };

  const filtered = filterStatus
    ? appointments.filter((a) => a.status === filterStatus)
    : appointments;

  const stats = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    confirmed: appointments.filter((a) => a.status === 'confirmed').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
    cancelled: appointments.filter((a) => a.status === 'cancelled').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Laporan Janji Temu</h2>
          <p className="text-gray-500 text-sm mt-1">Lihat dan ekspor data laporan klinik</p>
        </div>
        <button
          onClick={handleExportXlsx}
          disabled={exporting}
          className="btn-primary flex items-center gap-2 bg-green-600 hover:bg-green-700"
        >
          {exporting ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Mengekspor...
            </>
          ) : (
            <>📥 Export Excel</>
          )}
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'bg-blue-50 text-blue-700' },
          { label: 'Menunggu', value: stats.pending, color: 'bg-yellow-50 text-yellow-700' },
          { label: 'Dikonfirmasi', value: stats.confirmed, color: 'bg-blue-50 text-blue-700' },
          { label: 'Selesai', value: stats.completed, color: 'bg-green-50 text-green-700' },
          { label: 'Dibatalkan', value: stats.cancelled, color: 'bg-red-50 text-red-700' },
        ].map((s) => (
          <div key={s.label} className={`card text-center ${s.color}`}>
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="text-sm mt-1 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="card p-4 flex flex-wrap gap-2">
        {['', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filterStatus === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s === '' ? 'Semua' : s === 'pending' ? 'Menunggu' : s === 'confirmed' ? 'Dikonfirmasi' : s === 'completed' ? 'Selesai' : 'Dibatalkan'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">No</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Pasien</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Dokter</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Tanggal</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Diagnosis</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Pengobatan</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400">
                      Tidak ada data.
                    </td>
                  </tr>
                ) : (
                  filtered.map((appt, idx) => (
                    <tr key={appt.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-400">{idx + 1}</td>
                      <td className="py-3 px-4 font-medium text-gray-900">{appt.patient?.user?.name || '-'}</td>
                      <td className="py-3 px-4">
                        <p className="text-gray-900">{appt.doctor?.name || '-'}</p>
                        <p className="text-xs text-blue-500">{appt.doctor?.specialty || ''}</p>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(appt.date).toLocaleString('id-ID', {
                          day: '2-digit', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={appt.status} />
                      </td>
                      <td className="py-3 px-4 text-gray-600 max-w-xs">
                        <p className="truncate">{appt.medicalRecord?.diagnosis || '-'}</p>
                      </td>
                      <td className="py-3 px-4 text-gray-600 max-w-xs">
                        <p className="truncate">{appt.medicalRecord?.treatment || '-'}</p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;

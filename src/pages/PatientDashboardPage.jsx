import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const PatientDashboardPage = () => {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      // Filter hanya janji temu milik pasien ini
      const all = res.data.data || [];
      const mine = all.filter(
        (a) => a.patient?.user?.email === user?.email
      );
      setAppointments(mine);
    } catch (err) {
      toast.error('Gagal memuat data janji temu.');
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'confirmed': return 'bg-blue-100 text-blue-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const statusLabel = (status) => {
    switch (status) {
      case 'completed': return 'Selesai';
      case 'confirmed': return 'Dikonfirmasi';
      case 'cancelled': return 'Dibatalkan';
      default: return 'Menunggu';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🏥</span>
          <h1 className="text-xl font-bold text-gray-800">Sistem Klinik</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            className="text-sm text-red-500 hover:text-red-700 font-medium border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-1">
            Selamat datang, {user?.name}! 👋
          </h2>
          <p className="text-gray-500 text-sm">Berikut riwayat janji temu Anda.</p>
        </div>

        {/* Appointments */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Janji Temu Saya</h3>

          {loading ? (
            <div className="text-center py-8 text-gray-400">Memuat data...</div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-4xl mb-2">📅</p>
              <p>Belum ada janji temu.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div key={appt.id} className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{appt.doctor?.name}</p>
                      <p className="text-sm text-gray-500">{appt.doctor?.specialty}</p>
                      <p className="text-sm text-gray-400 mt-1">
                        📅 {new Date(appt.date).toLocaleDateString('id-ID', {
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </p>
                      {appt.notes && (
                        <p className="text-sm text-gray-500 mt-1">📝 {appt.notes}</p>
                      )}
                      {appt.medicalRecord?.diagnosis && (
                        <p className="text-sm text-green-600 mt-1">
                          🩺 Diagnosis: {appt.medicalRecord.diagnosis}
                        </p>
                      )}
                    </div>
                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColor(appt.status)}`}>
                      {statusLabel(appt.status)}
                    </span>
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

export default PatientDashboardPage;

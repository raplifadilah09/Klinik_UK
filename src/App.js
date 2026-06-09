import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import PatientLayout from './components/PatientLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/PatientsPage';
import DoctorsPage from './pages/DoctorsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import ReportsPage from './pages/ReportsPage';
import DashboardUser from './pages/patient/DashboardUser';
import ProfileUser from './pages/patient/ProfileUser';
import MyAppointments from './pages/patient/MyAppointments';
import MyMedicalRecords from './pages/patient/MyMedicalRecords';
import LayananPage from './pages/patient/LayananPage';
import TestimoniPage from './pages/patient/TestimoniPage';
import CariDokterPage from './pages/patient/CariDokterPage';

// Redirect ke halaman sesuai role
const RoleRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user?.role === 'admin') return <Navigate to="/dashboard" replace />;
  // Semua orang (termasuk guest) ke patient-home; modal login muncul di sana
  return <Navigate to="/patient-home" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '10px', background: '#333', color: '#fff' },
            success: { style: { background: '#059669' } },
            error: { style: { background: '#DC2626' } },
          }}
        />
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* ===== HALAMAN PASIEN ===== */}
          <Route path="/patient-home" element={
            <PrivateRoute>
              <PatientLayout><DashboardUser /></PatientLayout>
            </PrivateRoute>
          } />
          <Route path="/patient-profile" element={
            <PrivateRoute>
              <PatientLayout><ProfileUser /></PatientLayout>
            </PrivateRoute>
          } />
          <Route path="/patient-appointments" element={
            <PrivateRoute>
              <PatientLayout><MyAppointments /></PatientLayout>
            </PrivateRoute>
          } />
          <Route path="/patient-medical-records" element={
            <PrivateRoute>
              <PatientLayout><MyMedicalRecords /></PatientLayout>
            </PrivateRoute>
          } />
          <Route path="/patient-layanan" element={
            <PrivateRoute>
              <PatientLayout><LayananPage /></PatientLayout>
            </PrivateRoute>
          } />
          <Route path="/patient-testimoni" element={
            <PrivateRoute>
              <PatientLayout><TestimoniPage /></PatientLayout>
            </PrivateRoute>
          } />
          <Route path="/patient-cari-dokter" element={
            <PrivateRoute>
              <PatientLayout><CariDokterPage /></PatientLayout>
            </PrivateRoute>
          } />

          {/* ===== HALAMAN ADMIN ===== */}
          <Route path="/dashboard" element={
            <PrivateRoute adminOnly>
              <Layout><DashboardPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/patients" element={
            <PrivateRoute adminOnly>
              <Layout><PatientsPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/doctors" element={
            <PrivateRoute adminOnly>
              <Layout><DoctorsPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/appointments" element={
            <PrivateRoute adminOnly>
              <Layout><AppointmentsPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/reports" element={
            <PrivateRoute adminOnly>
              <Layout><ReportsPage /></Layout>
            </PrivateRoute>
          } />

          {/* Redirect root berdasarkan role */}
          <Route path="/" element={<RoleRedirect />} />
          <Route path="*" element={<RoleRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

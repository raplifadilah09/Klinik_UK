import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';

const PrivateRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#f0f7f1]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2eaa4e]" />
      </div>
    );
  }

  // Belum login → tampilkan halaman (blur) + modal login di atas
  if (!user) {
    return (
      <div className="relative">
        {/* Konten halaman (hanya DashboardUser yang dirender untuk guest) */}
        <div className="pointer-events-none select-none filter blur-sm brightness-75">
          {children}
        </div>
        {/* Modal login tak bisa ditutup */}
        <LoginModal />
      </div>
    );
  }

  // Sudah login tapi halaman admin-only, user bukan admin
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/patient-home" replace />;
  }

  return children;
};

export default PrivateRoute;

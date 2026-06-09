import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/* ─── Icons ──────────────────────────────────────────────── */
const EmailIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);
const LockIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);
const UserIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);
const EyeIcon = ({ open }) => open ? (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
) : (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

/* ─── Reusable Input ─────────────────────────────────────── */
const Field = ({ label, type, value, onChange, placeholder, icon, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-300">
        {icon}
      </div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 placeholder-gray-300 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2eaa4e] focus:border-transparent transition"
        required
      />
      {children && (
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center">{children}</div>
      )}
    </div>
  </div>
);

/* ─── Logo mark ──────────────────────────────────────────── */
const LogoMark = () => (
  <svg width="36" height="36" viewBox="0 0 44 44" fill="none">
    <circle cx="22" cy="22" r="20" stroke="#2eaa4e" strokeWidth="2.5" />
    <path d="M22 10 C14 10 10 16 10 22 C10 28 14 32 20 33 C20 27 18 23 22 20 C26 23 24 27 24 33 C30 32 34 28 34 22 C34 16 30 10 22 10Z"
      fill="#2eaa4e" opacity="0.85" />
    <circle cx="22" cy="22" r="3" fill="#2eaa4e" />
  </svg>
);

/* ════════════════════════════════════════════════════════════
   LOGIN MODAL — split layout (kiri gelap, kanan form)
   Tidak bisa ditutup sebelum login
════════════════════════════════════════════════════════════ */
const LoginModal = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab]           = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [remember, setRemember] = useState(true);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm]     = useState({ name: '', email: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) { toast.error('Email dan password wajib diisi.'); return; }
    setLoading(true);
    try {
      const userData = await login(loginForm.email, loginForm.password);
      toast.success('Login berhasil!');
      if (userData.role === 'admin') navigate('/dashboard');
      // patient → modal hilang otomatis (user state terisi)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email atau password salah.');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regForm.name || !regForm.email || !regForm.password) { toast.error('Semua field wajib diisi.'); return; }
    if (regForm.password.length < 6) { toast.error('Password minimal 6 karakter.'); return; }
    setLoading(true);
    try {
      await register(regForm.name, regForm.email, regForm.password, 'patient');
      toast.success('Registrasi berhasil! Selamat datang.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registrasi gagal.');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop blur */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Modal card — split */}
      <div className="relative flex w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
        style={{ minHeight: '480px' }}>

        {/* ══ KIRI — panel gelap ══ */}
        <div className="hidden sm:flex sm:w-[42%] flex-col justify-between p-8 relative overflow-hidden"
          style={{ background: 'radial-gradient(ellipse at 30% 60%, #2eaa4e 0%, #1a5c2a 45%, #0d1a10 100%)' }}>

          {/* Blur circles dekorasi */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 rounded-full bg-[#2eaa4e]/30 blur-3xl pointer-events-none" />
          <div className="absolute bottom-8 left-4 w-28 h-28 rounded-full bg-[#2eaa4e]/20 blur-2xl pointer-events-none" />

          {/* Logo top */}
          <div className="relative z-10 flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="text-white font-extrabold text-base">klinik</span>
          </div>

          {/* Teks bawah */}
          <div className="relative z-10">
            <h2 className="text-white font-extrabold text-xl leading-snug mb-2">
              Layanan Kesehatan<br />Terpercaya
            </h2>
            <p className="text-white/50 text-xs leading-relaxed">
              Reservasi dokter online kapan saja.<br />
              Rekam medis digital yang aman.
            </p>
          </div>
        </div>

        {/* ══ KANAN — form putih ══ */}
        <div className="flex-1 bg-white flex flex-col justify-center px-8 py-8">

          {/* Logo + heading */}
          <div className="flex flex-col items-center mb-6">
            <LogoMark />
            <h1 className="text-xl font-extrabold text-gray-900 mt-3">
              {tab === 'login' ? 'Selamat datang kembali' : 'Buat akun baru'}
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {tab === 'login' ? 'Masuk untuk melanjutkan' : 'Daftar sebagai pasien'}
            </p>
          </div>

          {/* ── Form Login ── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <Field label="Email" type="email" value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                placeholder="email@contoh.com" icon={<EmailIcon />} />

              <Field label="Password" type={showPass ? 'text' : 'password'} value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="Kata sandi Anda" icon={<LockIcon />}>
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="text-gray-300 hover:text-gray-500 transition-colors">
                  <EyeIcon open={showPass} />
                </button>
              </Field>

              {/* Remember */}
              <label className="flex items-center gap-2.5 cursor-pointer select-none pt-0.5">
                <div onClick={() => setRemember(!remember)}
                  className={`w-4.5 h-4.5 w-5 h-5 rounded flex items-center justify-center border-2 transition-colors flex-shrink-0 ${
                    remember ? 'bg-[#2eaa4e] border-[#2eaa4e]' : 'border-gray-300'
                  }`}>
                  {remember && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-sm text-gray-600">Ingat saya</span>
              </label>

              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white text-sm disabled:opacity-60 transition-all"
                style={{ background: 'linear-gradient(135deg, #2eaa4e 0%, #48d06a 100%)' }}>
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Memproses...
                  </span>
                ) : 'Masuk'}
              </button>

              <p className="text-center text-xs text-gray-400 pt-1">
                Belum punya akun?{' '}
                <button type="button" onClick={() => setTab('register')}
                  className="text-[#2eaa4e] font-semibold hover:underline">
                  Daftar sekarang
                </button>
              </p>
            </form>
          )}

          {/* ── Form Register ── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <Field label="Nama Lengkap" type="text" value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                placeholder="Nama lengkap Anda" icon={<UserIcon />} />

              <Field label="Email" type="email" value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                placeholder="email@contoh.com" icon={<EmailIcon />} />

              <Field label="Password" type={showPass ? 'text' : 'password'} value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                placeholder="Minimal 6 karakter" icon={<LockIcon />}>
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="text-gray-300 hover:text-gray-500 transition-colors">
                  <EyeIcon open={showPass} />
                </button>
              </Field>

              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white text-sm disabled:opacity-60 transition-all"
                style={{ background: 'linear-gradient(135deg, #2eaa4e 0%, #48d06a 100%)' }}>
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Memproses...
                  </span>
                ) : 'Daftar'}
              </button>

              <p className="text-center text-xs text-gray-400 pt-1">
                Sudah punya akun?{' '}
                <button type="button" onClick={() => setTab('login')}
                  className="text-[#2eaa4e] font-semibold hover:underline">
                  Masuk di sini
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;

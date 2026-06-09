import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/* ─── Input dengan icon kiri ─────────────────────────────── */
const InputField = ({ label, type, value, onChange, placeholder, icon, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
    <div className="relative">
      {/* icon kiri */}
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-300">
        {icon}
      </div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl pl-10 pr-11 py-3 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#2eaa4e] focus:border-transparent transition bg-gray-50 focus:bg-white"
        required
      />
      {/* slot kanan (toggle password) */}
      {children && (
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center">
          {children}
        </div>
      )}
    </div>
  </div>
);

/* ─── SVG icons ──────────────────────────────────────────── */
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
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
) : (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

/* ─── Logo mark (lingkaran + daun) ──────────────────────── */
const LogoMark = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
    <circle cx="22" cy="22" r="20" stroke="#2eaa4e" strokeWidth="2.5" />
    <path d="M22 10 C14 10 10 16 10 22 C10 28 14 32 20 33 C20 27 18 23 22 20 C26 23 24 27 24 33 C30 32 34 28 34 22 C34 16 30 10 22 10Z"
      fill="#2eaa4e" opacity="0.85" />
    <circle cx="22" cy="22" r="3" fill="#2eaa4e" />
  </svg>
);

/* ════════════════════════════════════════════════════════════
   LOGIN PAGE  — split layout
════════════════════════════════════════════════════════════ */
const LoginPage = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab]           = useState('login');   // 'login' | 'register'
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [remember, setRemember] = useState(true);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm]     = useState({ name: '', email: '', password: '' });

  /* ── Handlers ── */
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) { toast.error('Email dan password wajib diisi.'); return; }
    setLoading(true);
    try {
      const userData = await login(loginForm.email, loginForm.password);
      toast.success('Login berhasil!');
      if (userData.role === 'admin') navigate('/dashboard');
      else navigate('/patient-home');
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
      const userData = await register(regForm.name, regForm.email, regForm.password, 'patient');
      toast.success('Registrasi berhasil!');
      navigate('/patient-home');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registrasi gagal.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex">

      {/* ══════ KIRI — panel gelap ══════ */}
      <div className="hidden lg:flex lg:w-[38%] relative overflow-hidden flex-col justify-between p-10"
        style={{ background: 'radial-gradient(ellipse at 30% 60%, #2eaa4e 0%, #1a5c2a 45%, #0d1a10 100%)' }}>

        {/* tombol back */}
        <Link to="/patient-home"
          className="flex items-center gap-2 text-white/60 hover:text-white text-sm font-medium transition-colors w-fit">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Kembali ke website
        </Link>

        {/* Dekorasi lingkaran blur */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-[#2eaa4e]/30 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-40 h-40 rounded-full bg-[#2eaa4e]/20 blur-2xl pointer-events-none" />

        {/* Teks bawah */}
        <div className="relative z-10">
          <h2 className="text-white font-extrabold text-3xl leading-snug mb-3">
            Layanan Kesehatan<br />Terpercaya
          </h2>
          <p className="text-white/50 text-sm leading-relaxed">
            Reservasi dokter online kapan saja.<br />
            Rekam medis digital yang aman dan mudah diakses.
          </p>
        </div>
      </div>

      {/* ══════ KANAN — form putih ══════ */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 bg-white">

        {/* Mobile: back link */}
        <div className="lg:hidden w-full max-w-sm mb-6">
          <Link to="/patient-home"
            className="flex items-center gap-1.5 text-gray-400 hover:text-gray-700 text-sm transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Kembali ke website
          </Link>
        </div>

        <div className="w-full max-w-sm">

          {/* Logo + judul */}
          <div className="flex flex-col items-center mb-8">
            <LogoMark />
            <h1 className="text-2xl font-extrabold text-gray-900 mt-4">
              {tab === 'login' ? 'Selamat datang kembali' : 'Buat akun baru'}
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {tab === 'login' ? 'Masuk untuk melanjutkan' : 'Daftar sebagai pasien'}
            </p>
          </div>

          {/* ── FORM LOGIN ── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <InputField
                label="Email"
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                placeholder="email@contoh.com"
                icon={<EmailIcon />}
              />
              <InputField
                label="Password"
                type={showPass ? 'text' : 'password'}
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="Kata sandi Anda"
                icon={<LockIcon />}
              >
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="text-gray-300 hover:text-gray-500 transition-colors">
                  <EyeIcon open={showPass} />
                </button>
              </InputField>

              {/* Remember me */}
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <div
                  onClick={() => setRemember(!remember)}
                  className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-colors flex-shrink-0 ${
                    remember ? 'bg-[#2eaa4e] border-[#2eaa4e]' : 'border-gray-300'
                  }`}
                >
                  {remember && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-sm text-gray-600">Ingat saya</span>
              </label>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white text-sm transition-all disabled:opacity-60 mt-1"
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

              <p className="text-center text-sm text-gray-400 pt-1">
                Belum punya akun?{' '}
                <button type="button" onClick={() => setTab('register')}
                  className="text-[#2eaa4e] font-semibold hover:underline">
                  Daftar sekarang
                </button>
              </p>
            </form>
          )}

          {/* ── FORM REGISTER ── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <InputField
                label="Nama Lengkap"
                type="text"
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                placeholder="Nama lengkap Anda"
                icon={<UserIcon />}
              />
              <InputField
                label="Email"
                type="email"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                placeholder="email@contoh.com"
                icon={<EmailIcon />}
              />
              <InputField
                label="Password"
                type={showPass ? 'text' : 'password'}
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                placeholder="Minimal 6 karakter"
                icon={<LockIcon />}
              >
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="text-gray-300 hover:text-gray-500 transition-colors">
                  <EyeIcon open={showPass} />
                </button>
              </InputField>

              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white text-sm transition-all disabled:opacity-60 mt-1"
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

              <p className="text-center text-sm text-gray-400 pt-1">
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

export default LoginPage;

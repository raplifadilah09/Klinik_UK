import React, { useEffect, useState, useRef } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProfileUser = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileRef = useRef();
  const [form, setForm] = useState({ name: '', dob: '', address: '', phone: '' });
  const [passForm, setPassForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/patients/me');
      const data = res.data.data;
      setProfile(data);
      setForm({ name: data.user?.name || '', dob: data.dob || '', address: data.address || '', phone: data.phone || '' });
    } catch { toast.error('Gagal memuat profil.'); }
    finally { setLoading(false); }
  };

  const handleSaveProfile = async () => {
    if (!form.name?.trim()) { toast.error('Nama lengkap tidak boleh kosong.'); return; }
    setSaving(true);
    try {
      const res = await api.put('/patients/me', form);
      toast.success('Profil berhasil diperbarui.');
      setEditMode(false);
      // Sinkronisasi nama di localStorage agar navbar langsung update
      const updatedUser = res.data.data?.user;
      if (updatedUser) {
        const stored = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...stored, name: updatedUser.name }));
      }
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan profil.');
    } finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (passForm.newPassword !== passForm.confirmPassword) { toast.error('Konfirmasi password tidak cocok.'); return; }
    if (passForm.newPassword.length < 6) { toast.error('Password baru minimal 6 karakter.'); return; }
    setSaving(true);
    try {
      await api.put('/patients/me/password', { oldPassword: passForm.oldPassword, newPassword: passForm.newPassword });
      toast.success('Password berhasil diubah.');
      setPasswordMode(false);
      setPassForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Gagal mengubah password.'); }
    finally { setSaving(false); }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoPreview(URL.createObjectURL(file));
    const formData = new FormData();
    formData.append('photo', file);
    api.post('/patients/me/photo', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(() => { toast.success('Foto berhasil diupload.'); fetchProfile(); })
      .catch(() => toast.error('Gagal upload foto.'));
  };

  const photoUrl = photoPreview || (profile?.photo ? `http://localhost:5000/uploads/${profile.photo}` : null);
  const noRM = `TIR-${String(user?.id || 0).padStart(8, '0')}`;

  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2eaa4e] focus:border-transparent";

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin h-8 w-8 border-b-2 border-[#2eaa4e] rounded-full" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Profil Saya</h2>

      {/* Foto & info utama */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-5">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-[#2eaa4e]/10 flex items-center justify-center border-4 border-[#2eaa4e]/20">
              {photoUrl ? (
                <img src={photoUrl} alt="Foto" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-[#2eaa4e]">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <button
              onClick={() => fileRef.current.click()}
              className="absolute bottom-0 right-0 w-7 h-7 bg-[#e91e8c] text-white rounded-full flex items-center justify-center shadow hover:bg-[#c2185b] transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">{profile?.user?.name}</h3>
            <p className="text-gray-400 text-sm">{profile?.user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              <span className="text-xs text-gray-400">No. RM: {noRM}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Data diri */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-800">Data Diri</h3>
          {!editMode && (
            <button onClick={() => setEditMode(true)} className="text-sm text-[#e91e8c] font-medium hover:underline">
              Edit Profil
            </button>
          )}
        </div>

        {editMode ? (
          <div className="space-y-4">
            {[
              { label: 'Nama Lengkap', key: 'name', type: 'text', placeholder: 'Nama lengkap' },
              { label: 'Tanggal Lahir', key: 'dob', type: 'date' },
              { label: 'No. Telepon', key: 'phone', type: 'text', placeholder: '08xxxxxxxxxx' },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">{f.label}</label>
                <input
                  type={f.type}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className={inputClass}
                />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Alamat</label>
              <textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                rows={3}
                className={`${inputClass} resize-none`}
              />
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={handleSaveProfile} disabled={saving}
                className="bg-[#2eaa4e] hover:bg-[#27923f] text-white px-6 py-2.5 rounded-full text-sm font-semibold transition disabled:opacity-50">
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
              <button onClick={() => setEditMode(false)}
                className="px-6 py-2.5 border border-gray-200 rounded-full text-gray-500 hover:bg-gray-50 text-sm transition">
                Batal
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {[
              { label: 'Nama Lengkap', value: profile?.user?.name },
              { label: 'Email', value: profile?.user?.email },
              { label: 'Tanggal Lahir', value: profile?.dob ? new Date(profile.dob).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-' },
              { label: 'No. Telepon', value: profile?.phone || '-' },
              { label: 'Alamat', value: profile?.address || '-' },
            ].map((item) => (
              <div key={item.label} className="flex gap-4 py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-400 w-32 flex-shrink-0">{item.label}</span>
                <span className="text-sm text-gray-700 font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ganti password */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-800">Edit Password</h3>
          {!passwordMode && (
            <button onClick={() => setPasswordMode(true)} className="text-sm text-[#e91e8c] font-medium hover:underline">
              Ubah Password
            </button>
          )}
        </div>

        {passwordMode ? (
          <div className="space-y-4">
            {[
              { label: 'Password Lama', key: 'oldPassword', placeholder: 'Masukkan password lama' },
              { label: 'Password Baru', key: 'newPassword', placeholder: 'Minimal 6 karakter' },
              { label: 'Konfirmasi Password Baru', key: 'confirmPassword', placeholder: 'Ulangi password baru' },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">{f.label}</label>
                <input
                  type="password"
                  value={passForm[f.key]}
                  onChange={(e) => setPassForm({ ...passForm, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className={inputClass}
                />
              </div>
            ))}
            <div className="flex gap-3 pt-1">
              <button onClick={handleChangePassword} disabled={saving}
                className="bg-[#2eaa4e] hover:bg-[#27923f] text-white px-6 py-2.5 rounded-full text-sm font-semibold transition disabled:opacity-50">
                {saving ? 'Menyimpan...' : 'Ubah Password'}
              </button>
              <button onClick={() => setPasswordMode(false)}
                className="px-6 py-2.5 border border-gray-200 rounded-full text-gray-500 hover:bg-gray-50 text-sm transition">
                Batal
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-400">Klik "Ubah Password" untuk mengganti password akun Anda.</p>
        )}
      </div>
    </div>
  );
};

export default ProfileUser;

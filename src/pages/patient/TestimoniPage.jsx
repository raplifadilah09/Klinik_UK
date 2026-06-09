import React, { useEffect, useState, useRef } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Stars = ({ rating, size = 'sm' }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map((s) => (
      <svg key={s} className={`${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} ${s <= rating ? 'text-yellow-400' : 'text-gray-200'}`}
        fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

const TestimoniPage = () => {
  const { user } = useAuth();
  const [testimonis, setTestimonis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ rating: 5, comment: '' });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef();

  useEffect(() => { fetchTestimonis(); }, []);

  const fetchTestimonis = async () => {
    try {
      const res = await api.get('/testimonis');
      setTestimonis(res.data.data || []);
    } catch { toast.error('Gagal memuat testimoni.'); }
    finally { setLoading(false); }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.comment.trim()) { toast.error('Komentar wajib diisi.'); return; }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('rating', form.rating);
      fd.append('comment', form.comment);
      if (photo) fd.append('photo', photo);
      await api.post('/testimonis', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Testimoni berhasil dikirim!');
      setShowForm(false);
      setForm({ rating: 5, comment: '' });
      setPhoto(null);
      setPhotoPreview(null);
      fetchTestimonis();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengirim testimoni.');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus testimoni ini?')) return;
    try {
      await api.delete(`/testimonis/${id}`);
      toast.success('Testimoni dihapus.');
      fetchTestimonis();
    } catch { toast.error('Gagal menghapus.'); }
  };

  const avgRating = testimonis.length
    ? (testimonis.reduce((s, t) => s + t.rating, 0) / testimonis.length).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-[#f5faf6]">
      {/* Header hijau */}
      <div className="bg-[#2eaa4e] pt-8 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-2">Testimoni</h1>
          <p className="text-green-100 text-sm">Apa kata pasien kami tentang layanan klinik</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-6 pb-12">
        {/* Stats bar */}
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-8 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-4xl font-bold text-[#2eaa4e]">{avgRating}</p>
              <Stars rating={Math.round(avgRating)} />
              <p className="text-xs text-gray-400 mt-1">{testimonis.length} ulasan</p>
            </div>
            <div className="w-px h-12 bg-gray-100" />
            <div className="space-y-1">
              {[5,4,3,2,1].map((r) => {
                const count = testimonis.filter(t => t.rating === r).length;
                const pct = testimonis.length ? (count / testimonis.length) * 100 : 0;
                return (
                  <div key={r} className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-2">{r}</span>
                    <svg className="w-3 h-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-gray-400">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-[#e91e8c] hover:bg-[#c2185b] text-white font-semibold px-5 py-2.5 rounded-full text-sm transition shadow"
          >
            {showForm ? '✕ Batal' : '✍️ Tulis Testimoni'}
          </button>
        </div>

        {/* Form testimoni */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-8 border-t-4 border-[#2eaa4e]">
            <h3 className="font-bold text-gray-800 mb-4">Bagikan Pengalaman Anda</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map((r) => (
                    <button key={r} type="button" onClick={() => setForm({ ...form, rating: r })}>
                      <svg className={`w-8 h-8 transition ${r <= form.rating ? 'text-yellow-400' : 'text-gray-200 hover:text-yellow-300'}`}
                        fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                  <span className="text-sm text-gray-400 self-center ml-1">{form.rating}/5</span>
                </div>
              </div>

              {/* Foto */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Foto (opsional)</label>
                <div className="flex items-center gap-3">
                  {photoPreview ? (
                    <img src={photoPreview} alt="preview" className="w-14 h-14 rounded-full object-cover border-2 border-[#2eaa4e]" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-300 text-2xl">👤</div>
                  )}
                  <button type="button" onClick={() => fileRef.current.click()}
                    className="text-sm text-[#2eaa4e] border border-[#2eaa4e] px-3 py-1.5 rounded-lg hover:bg-[#2eaa4e]/5 transition">
                    Upload Foto
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                </div>
              </div>

              {/* Komentar */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Komentar</label>
                <textarea
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder="Ceritakan pengalaman Anda menggunakan layanan klinik kami..."
                  rows={4}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2eaa4e] resize-none"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={submitting}
                  className="bg-[#2eaa4e] hover:bg-[#27923f] text-white font-semibold px-6 py-2.5 rounded-full text-sm transition disabled:opacity-50">
                  {submitting ? 'Mengirim...' : 'Kirim Testimoni'}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 border border-gray-200 rounded-full text-gray-500 hover:bg-gray-50 text-sm transition">
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Grid testimoni */}
        {loading ? (
          <div className="grid md:grid-cols-4 gap-5">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
                <div className="w-16 h-16 rounded-full bg-gray-200 mx-auto mb-3" />
                <div className="h-3 bg-gray-200 rounded w-2/3 mx-auto mb-2" />
                <div className="h-2 bg-gray-100 rounded w-full mb-1" />
                <div className="h-2 bg-gray-100 rounded w-4/5" />
              </div>
            ))}
          </div>
        ) : testimonis.length === 0 ? (
          <div className="text-center py-16 text-gray-300">
            <p className="text-5xl mb-3">💬</p>
            <p className="text-gray-400">Belum ada testimoni. Jadilah yang pertama!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-4 gap-5">
            {testimonis.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition relative">
                {/* Hapus jika milik sendiri */}
                {t.user_id === user?.id && (
                  <button onClick={() => handleDelete(t.id)}
                    className="absolute top-3 right-3 text-gray-300 hover:text-red-400 transition text-xs">
                    ✕
                  </button>
                )}
                {/* Foto */}
                <div className="flex flex-col items-center mb-3">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-[#2eaa4e]/10 mb-2 border-2 border-[#2eaa4e]/20">
                    {t.photo ? (
                      <img src={`http://localhost:5000/uploads/${t.photo}`} alt={t.name}
                        className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#2eaa4e] font-bold text-xl">
                        {t.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <p className="font-semibold text-gray-800 text-sm text-center">{t.name}</p>
                  <Stars rating={t.rating} />
                </div>
                <p className="text-gray-500 text-xs leading-relaxed text-center line-clamp-5">
                  "{t.comment}"
                </p>
                <p className="text-gray-300 text-xs text-center mt-2">
                  {new Date(t.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TestimoniPage;

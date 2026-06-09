import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import { PageHeader, SearchBar, Field, ModalActions } from '../components/AdminTable';

const API_URL   = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';
const defForm   = { name: '', specialty: '', phone: '', photo: null };
const photoSrc  = (p) => p ? `${API_URL}/uploads/${p}` : null;

/* ── Shared SVG icons ─────────────────────────────────────── */
const Stethoscope = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v11a3 3 0 006 0V3M3 9v6a9 9 0 0018 0V9" />
  </svg>
);

/* ── Doctor Card ──────────────────────────────────────────── */
const DoctorCard = ({ doc, onEdit, onDelete, onProfile }) => {
  const [err, setErr] = useState(false);
  const src = !err && photoSrc(doc.photo);
  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col border border-gray-100">
      {/* Foto */}
      <div className="relative h-48 bg-gradient-to-br from-[#e8f5e9] to-[#c8f5d2] overflow-hidden">
        {src ? (
          <img src={src} alt={doc.name} onError={() => setErr(true)}
            className="w-full h-full object-cover object-top" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-[#2eaa4e]/20 flex items-center justify-center text-[#2eaa4e] text-3xl font-bold">
              {doc.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
        <span className="absolute top-3 left-3 bg-white/90 text-[#1b7a38] text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Stethoscope /> {doc.specialty}
        </span>
      </div>
      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="font-bold text-gray-900 truncate">{doc.name}</p>
        <p className="text-[#2eaa4e] text-sm font-medium mt-0.5">{doc.specialty}</p>
        {doc.phone && <p className="text-gray-400 text-xs mt-1">{doc.phone}</p>}
        <div className="mt-auto pt-3 space-y-2">
          <button onClick={() => onProfile(doc)}
            className="w-full border-2 border-[#2eaa4e] text-[#2eaa4e] hover:bg-[#2eaa4e]/8 text-sm font-semibold py-2 rounded-xl transition-colors">
            Lihat Profil
          </button>
          <div className="flex gap-2">
            <button onClick={() => onEdit(doc)}
              className="flex-1 bg-[#2eaa4e] hover:bg-[#27923f] text-white text-sm font-medium py-2 rounded-xl transition-colors">
              Edit
            </button>
            <button onClick={() => onDelete(doc.id)}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium py-2 rounded-xl transition-colors border border-red-200">
              Hapus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Profile Modal ───────────────────────────────────────── */
const ProfileModal = ({ doc, onClose, onEdit }) => {
  const [err, setErr] = useState(false);
  if (!doc) return null;
  const src = !err && photoSrc(doc.photo);
  return (
    <Modal isOpen onClose={onClose} title="Profil Dokter">
      <div className="flex flex-col items-center gap-4">
        {src ? (
          <img src={src} alt={doc.name} onError={() => setErr(true)}
            className="w-28 h-28 rounded-full object-cover border-4 border-[#2eaa4e]/20 shadow-md" />
        ) : (
          <div className="w-28 h-28 rounded-full bg-[#2eaa4e]/10 flex items-center justify-center text-[#2eaa4e] text-4xl font-bold border-4 border-[#2eaa4e]/20">
            {doc.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="text-center">
          <h3 className="text-lg font-bold text-gray-900">{doc.name}</h3>
          <span className="inline-flex items-center gap-1.5 mt-1 px-3 py-1 bg-[#2eaa4e]/10 text-[#1b7a38] rounded-full text-sm font-medium">
            <Stethoscope /> {doc.specialty}
          </span>
        </div>
        {/* Detail rows */}
        <div className="w-full space-y-2">
          {[
            { label: 'Spesialisasi', value: doc.specialty, accent: 'bg-[#2eaa4e]/10 text-[#2eaa4e]' },
            doc.phone && { label: 'Telepon', value: doc.phone, accent: 'bg-blue-100 text-blue-600' },
            { label: 'ID Dokter', value: `#${doc.id}`, accent: 'bg-purple-100 text-purple-600' },
          ].filter(Boolean).map(({ label, value, accent }) => (
            <div key={label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${accent}`}>
                <span className="text-xs font-bold">{label.charAt(0)}</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
                <p className="text-sm font-semibold text-gray-800">{value}</p>
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => { onClose(); onEdit(doc); }}
          className="w-full bg-[#2eaa4e] hover:bg-[#27923f] text-white font-semibold py-3 rounded-xl transition-colors">
          Edit Data Dokter
        </button>
      </div>
    </Modal>
  );
};

/* ── Main Page ────────────────────────────────────────────── */
const DoctorsPage = () => {
  const [doctors,  setDoctors]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [spec,     setSpec]     = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [profile,  setProfile]  = useState(null);
  const [editing,  setEditing]  = useState(null);
  const [form,     setForm]     = useState(defForm);
  const [preview,  setPreview]  = useState(null);
  const [saving,   setSaving]   = useState(false);

  const load = useCallback(async () => {
    try   { const r = await api.get('/doctors'); setDoctors(r.data.data ?? []); }
    catch { toast.error('Gagal memuat data dokter.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);

  const openCreate = () => { setEditing(null); setForm(defForm); setPreview(null); setFormOpen(true); };
  const openEdit   = (d) => {
    setEditing(d);
    setForm({ name: d.name, specialty: d.specialty, phone: d.phone || '', photo: null });
    setPreview(photoSrc(d.photo));
    setFormOpen(true);
  };

  const handleChange = ({ target: { name, value, files } }) => {
    if (name === 'photo' && files[0]) { setForm(f => ({ ...f, photo: files[0] })); setPreview(URL.createObjectURL(files[0])); }
    else setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.specialty) { toast.error('Nama dan spesialisasi wajib diisi.'); return; }
    setSaving(true);
    const fd = new FormData();
    fd.append('name', form.name); fd.append('specialty', form.specialty);
    if (form.phone) fd.append('phone', form.phone);
    if (form.photo) fd.append('photo', form.photo);
    const opts = { headers: { 'Content-Type': 'multipart/form-data' } };
    try {
      editing ? await api.put(`/doctors/${editing.id}`, fd, opts) : await api.post('/doctors', fd, opts);
      toast.success(`Data dokter berhasil ${editing ? 'diperbarui' : 'ditambahkan'}.`);
      setFormOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Terjadi kesalahan.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus data dokter ini?')) return;
    try   { await api.delete(`/doctors/${id}`); toast.success('Dokter dihapus.'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Gagal menghapus.'); }
  };

  const specs    = [...new Set(doctors.map(d => d.specialty))].sort();
  const filtered = doctors.filter(d => {
    const q = search.toLowerCase();
    return (!q || d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q))
      && (!spec || d.specialty === spec);
  });

  return (
    <div className="space-y-5">
      <PageHeader title="Manajemen Dokter" sub={`Kelola data master dokter • ${doctors.length} dokter`}>
        <button onClick={load}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-[#2eaa4e] border border-gray-200 px-3 py-2 rounded-lg transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
        <button onClick={openCreate} className="btn-primary text-sm">+ Tambah Dokter</button>
      </PageHeader>

      {/* Search + specialty filter */}
      <SearchBar value={search} onChange={setSearch} placeholder="Cari nama atau spesialisasi..." />
      {specs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {['', ...specs].map(s => (
            <button key={s} onClick={() => setSpec(s)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                spec === s ? 'bg-[#2eaa4e] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {s || 'Semua'}
            </button>
          ))}
        </div>
      )}

      {!loading && (
        <p className="text-sm text-gray-500">
          Menampilkan <strong>{filtered.length}</strong> dari <strong>{doctors.length}</strong> dokter
        </p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 animate-pulse overflow-hidden">
              <div className="h-48 bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-8 bg-gray-200 rounded-xl" />
                <div className="flex gap-2"><div className="flex-1 h-8 bg-gray-200 rounded-xl" /><div className="flex-1 h-8 bg-gray-200 rounded-xl" /></div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-gray-400">
          <p className="text-lg font-semibold text-gray-600 mt-4">
            {search || spec ? 'Tidak ada dokter yang sesuai' : 'Belum ada data dokter'}
          </p>
          {(search || spec)
            ? <button onClick={() => { setSearch(''); setSpec(''); }} className="mt-3 text-[#2eaa4e] hover:underline text-sm">Tampilkan semua</button>
            : <button onClick={openCreate} className="mt-4 btn-primary text-sm">+ Tambah Dokter Pertama</button>
          }
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(d => (
            <DoctorCard key={d.id} doc={d} onEdit={openEdit} onDelete={handleDelete} onProfile={setProfile} />
          ))}
        </div>
      )}

      <ProfileModal doc={profile} onClose={() => setProfile(null)} onEdit={openEdit} />

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)}
        title={editing ? `Edit: ${editing.name}` : 'Tambah Dokter Baru'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Nama Dokter">
            <input type="text" name="name" value={form.name} onChange={handleChange}
              placeholder="dr. Nama Lengkap, Sp.X" className="input-field" required />
          </Field>
          <Field label="Spesialisasi">
            <input type="text" name="specialty" value={form.specialty} onChange={handleChange}
              placeholder="Umum, Anak, Gigi, dll." className="input-field" required />
          </Field>
          <Field label="Nomor Telepon">
            <input type="tel" name="phone" value={form.phone} onChange={handleChange}
              placeholder="08xxxxxxxxxx" className="input-field" />
          </Field>
          <Field label="Foto Dokter" hint="Format: JPG, PNG. Maks 5MB.">
            {preview && (
              <div className="flex items-center gap-3 mb-2">
                <img src={preview} alt="preview" className="w-16 h-16 rounded-full object-cover border-2 border-[#2eaa4e]/20" />
                <span className="text-xs text-gray-400">Preview foto</span>
              </div>
            )}
            <input type="file" name="photo" accept="image/*" onChange={handleChange}
              className="block w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-medium file:bg-[#2eaa4e]/10 file:text-[#2eaa4e] hover:file:bg-[#2eaa4e]/20 cursor-pointer" />
          </Field>
          <ModalActions submitting={saving} submitLabel={editing ? 'Simpan Perubahan' : 'Tambah Dokter'} onCancel={() => setFormOpen(false)} />
        </form>
      </Modal>
    </div>
  );
};

export default DoctorsPage;

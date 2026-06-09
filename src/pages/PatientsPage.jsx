import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import {
  PageHeader, SearchBar, TableWrap, THead,
  EmptyRow, AvatarCell, RowActions, Field, ModalActions,
} from '../components/AdminTable';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';
const defaultForm = { user_id: '', dob: '', address: '', phone: '', photo: null };

const COLS = [
  { label: 'Foto' }, { label: 'Nama' }, { label: 'Email' },
  { label: 'Telepon' }, { label: 'Tgl. Lahir' }, { label: 'Alamat' },
  { label: 'Aksi', right: true },
];

const PatientsPage = () => {
  const [patients,  setPatients]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [open,      setOpen]      = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(defaultForm);
  const [preview,   setPreview]   = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [search,    setSearch]    = useState('');

  const load = async () => {
    try   { const r = await api.get('/patients'); setPatients(r.data.data ?? []); }
    catch { toast.error('Gagal memuat data pasien.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(defaultForm); setPreview(null); setOpen(true); };
  const openEdit   = (p)  => {
    setEditing(p);
    setForm({ user_id: p.user_id, dob: p.dob || '', address: p.address || '', phone: p.phone || '', photo: null });
    setPreview(p.photo ? `${API_URL}/uploads/${p.photo}` : null);
    setOpen(true);
  };

  const handleChange = ({ target: { name, value, files } }) => {
    if (name === 'photo' && files[0]) { setForm(f => ({ ...f, photo: files[0] })); setPreview(URL.createObjectURL(files[0])); }
    else setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    const fd = new FormData();
    if (!editing)    fd.append('user_id', form.user_id);
    if (form.dob)    fd.append('dob',     form.dob);
    if (form.address)fd.append('address', form.address);
    if (form.phone)  fd.append('phone',   form.phone);
    if (form.photo)  fd.append('photo',   form.photo);
    const opts = { headers: { 'Content-Type': 'multipart/form-data' } };
    try {
      editing
        ? await api.put(`/patients/${editing.id}`, fd, opts)
        : await api.post('/patients', fd, opts);
      toast.success(`Data pasien berhasil ${editing ? 'diperbarui' : 'ditambahkan'}.`);
      setOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Terjadi kesalahan.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus data pasien ini?')) return;
    try   { await api.delete(`/patients/${id}`); toast.success('Pasien dihapus.'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Gagal menghapus.'); }
  };

  const filtered = patients.filter(p => {
    const q = search.toLowerCase();
    return (p.user?.name?.toLowerCase() ?? '').includes(q) || (p.user?.email?.toLowerCase() ?? '').includes(q);
  });

  return (
    <div className="space-y-5">
      <PageHeader title="Manajemen Pasien" sub={`Kelola data pasien klinik • ${patients.length} pasien`}>
        <button onClick={openCreate} className="btn-primary flex items-center gap-1.5 text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah Pasien
        </button>
      </PageHeader>

      <SearchBar value={search} onChange={setSearch} placeholder="Cari nama atau email pasien..." />

      <TableWrap loading={loading}>
        <THead cols={COLS} />
        <tbody className="divide-y divide-gray-50">
          {filtered.length === 0
            ? <EmptyRow colSpan={7} text={search ? 'Tidak ada hasil.' : 'Belum ada data pasien.'} />
            : filtered.map(p => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4">
                  <AvatarCell src={p.photo ? `${API_URL}/uploads/${p.photo}` : null} name={p.user?.name} />
                </td>
                <td className="py-3 px-4 font-semibold text-gray-800">{p.user?.name || '-'}</td>
                <td className="py-3 px-4 text-gray-500">{p.user?.email || '-'}</td>
                <td className="py-3 px-4 text-gray-500">{p.phone || '-'}</td>
                <td className="py-3 px-4 text-gray-500">{p.dob ? new Date(p.dob).toLocaleDateString('id-ID') : '-'}</td>
                <td className="py-3 px-4 text-gray-500 max-w-[180px] truncate">{p.address || '-'}</td>
                <td className="py-3 px-4">
                  <RowActions onEdit={() => openEdit(p)} onDelete={() => handleDelete(p.id)} />
                </td>
              </tr>
            ))
          }
        </tbody>
      </TableWrap>

      <Modal isOpen={open} onClose={() => setOpen(false)}
        title={editing ? 'Edit Data Pasien' : 'Tambah Pasien Baru'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editing && (
            <Field label="User ID" hint="Masukkan ID user yang sudah terdaftar">
              <input type="number" name="user_id" value={form.user_id} onChange={handleChange}
                placeholder="ID user" className="input-field" required />
            </Field>
          )}
          <Field label="Tanggal Lahir">
            <input type="date" name="dob" value={form.dob} onChange={handleChange} className="input-field" />
          </Field>
          <Field label="Nomor Telepon">
            <input type="tel" name="phone" value={form.phone} onChange={handleChange}
              placeholder="08xxxxxxxxxx" className="input-field" />
          </Field>
          <Field label="Alamat">
            <textarea name="address" value={form.address} onChange={handleChange}
              placeholder="Alamat lengkap" rows={3} className="input-field resize-none" />
          </Field>
          <Field label="Foto Pasien">
            {preview && <img src={preview} alt="preview" className="w-20 h-20 rounded-full object-cover border-2 border-[#2eaa4e]/20 mb-2" />}
            <input type="file" name="photo" accept="image/*" onChange={handleChange}
              className="block w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-medium file:bg-[#2eaa4e]/10 file:text-[#2eaa4e] hover:file:bg-[#2eaa4e]/20 cursor-pointer" />
          </Field>
          <ModalActions submitting={saving} submitLabel={editing ? 'Simpan Perubahan' : 'Tambah Pasien'} onCancel={() => setOpen(false)} />
        </form>
      </Modal>
    </div>
  );
};

export default PatientsPage;

import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import {
  PageHeader, FilterPills, TableWrap, THead,
  EmptyRow, Field, ModalActions,
} from '../components/AdminTable';

const defaultForm       = { patient_id: '', doctor_id: '', date: '', notes: '' };
const defaultStatusForm = { status: 'confirmed', diagnosis: '', treatment: '' };

const STATUS_OPTS = [
  { value: '', label: 'Semua' }, { value: 'pending', label: 'Menunggu' },
  { value: 'confirmed', label: 'Dikonfirmasi' }, { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

const COLS = [
  { label: 'Pasien' }, { label: 'Dokter' }, { label: 'Tanggal' },
  { label: 'Status' }, { label: 'Catatan' }, { label: 'Aksi', right: true },
];

const fmtDate = (d) => new Date(d).toLocaleString('id-ID', {
  day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients,     setPatients]     = useState([]);
  const [doctors,      setDoctors]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [createOpen,   setCreateOpen]   = useState(false);
  const [statusOpen,   setStatusOpen]   = useState(false);
  const [selected,     setSelected]     = useState(null);
  const [form,         setForm]         = useState(defaultForm);
  const [statusForm,   setStatusForm]   = useState(defaultStatusForm);
  const [saving,       setSaving]       = useState(false);
  const [filter,       setFilter]       = useState('');

  const load = async () => {
    try {
      const [a, p, d] = await Promise.all([
        api.get('/appointments'), api.get('/patients'), api.get('/doctors'),
      ]);
      setAppointments(a.data.data ?? []);
      setPatients(p.data.data ?? []);
      setDoctors(d.data.data ?? []);
    } catch { toast.error('Gagal memuat data.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openStatus = (appt) => {
    setSelected(appt);
    setStatusForm({ status: appt.status, diagnosis: appt.medicalRecord?.diagnosis || '', treatment: appt.medicalRecord?.treatment || '' });
    setStatusOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.date) { toast.error('Pasien, dokter, dan tanggal wajib diisi.'); return; }
    setSaving(true);
    try {
      await api.post('/appointments', form);
      toast.success('Janji temu berhasil dibuat.');
      setCreateOpen(false); setForm(defaultForm); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Gagal membuat janji temu.'); }
    finally { setSaving(false); }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.put(`/appointments/${selected.id}/status`, statusForm);
      toast.success('Status berhasil diperbarui.');
      setStatusOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Gagal memperbarui.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus janji temu ini? Rekam medis terkait juga terhapus.')) return;
    try   { await api.delete(`/appointments/${id}`); toast.success('Janji temu dihapus.'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Gagal menghapus.'); }
  };

  const filtered = filter ? appointments.filter(a => a.status === filter) : appointments;

  return (
    <div className="space-y-5">
      <PageHeader title="Manajemen Janji Temu" sub="Buat dan kelola janji temu pasien">
        <button onClick={() => setCreateOpen(true)} className="btn-primary text-sm">
          + Buat Janji Temu
        </button>
      </PageHeader>

      <FilterPills options={STATUS_OPTS} active={filter} onChange={setFilter} />

      <TableWrap loading={loading}>
        <THead cols={COLS} />
        <tbody className="divide-y divide-gray-50">
          {filtered.length === 0
            ? <EmptyRow colSpan={6} text="Belum ada janji temu." />
            : filtered.map(a => (
              <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4">
                  <p className="font-medium text-gray-900">{a.patient?.user?.name || '-'}</p>
                  <p className="text-xs text-gray-400">{a.patient?.user?.email || ''}</p>
                </td>
                <td className="py-3 px-4">
                  <p className="font-medium text-gray-900">{a.doctor?.name || '-'}</p>
                  <p className="text-xs text-[#2eaa4e]">{a.doctor?.specialty || ''}</p>
                </td>
                <td className="py-3 px-4 text-gray-600 text-xs">{fmtDate(a.date)}</td>
                <td className="py-3 px-4"><StatusBadge status={a.status} /></td>
                <td className="py-3 px-4 text-gray-500 max-w-xs truncate text-xs">{a.notes || '-'}</td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button onClick={() => openStatus(a)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg text-[#2eaa4e] hover:bg-[#2eaa4e]/10 transition-colors">
                      Update
                    </button>
                    <button onClick={() => handleDelete(a.id)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))
          }
        </tbody>
      </TableWrap>

      {/* Modal Buat Janji Temu */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Buat Janji Temu Baru">
        <div className="mb-4 p-3 bg-[#2eaa4e]/10 rounded-lg text-sm text-[#1b7a38]">
          Membuat janji temu otomatis membuat rekam medis kosong.
        </div>
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label="Pasien">
            <select name="patient_id" value={form.patient_id} onChange={e => setForm(f => ({ ...f, patient_id: e.target.value }))}
              className="input-field" required>
              <option value="">-- Pilih Pasien --</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.user?.name} ({p.user?.email})</option>)}
            </select>
          </Field>
          <Field label="Dokter">
            <select name="doctor_id" value={form.doctor_id} onChange={e => setForm(f => ({ ...f, doctor_id: e.target.value }))}
              className="input-field" required>
              <option value="">-- Pilih Dokter --</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
            </select>
          </Field>
          <Field label="Tanggal & Waktu">
            <input type="datetime-local" value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className="input-field" required />
          </Field>
          <Field label="Catatan">
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Keluhan atau catatan tambahan..." rows={3} className="input-field resize-none" />
          </Field>
          <ModalActions submitting={saving} submitLabel="Buat Janji Temu" onCancel={() => setCreateOpen(false)} />
        </form>
      </Modal>

      {/* Modal Update Status */}
      <Modal isOpen={statusOpen} onClose={() => setStatusOpen(false)} title="Update Status Janji Temu">
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <Field label="Status">
            <select name="status" value={statusForm.status}
              onChange={e => setStatusForm(f => ({ ...f, status: e.target.value }))}
              className="input-field">
              {STATUS_OPTS.filter(o => o.value).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>
          {statusForm.status === 'completed' && (
            <>
              <div className="p-3 bg-[#2eaa4e]/10 rounded-lg text-sm text-[#1b7a38]">
                Mengisi diagnosis akan memperbarui rekam medis.
              </div>
              <Field label="Diagnosis">
                <textarea value={statusForm.diagnosis}
                  onChange={e => setStatusForm(f => ({ ...f, diagnosis: e.target.value }))}
                  placeholder="Diagnosis dokter..." rows={3} className="input-field resize-none" />
              </Field>
              <Field label="Pengobatan">
                <textarea value={statusForm.treatment}
                  onChange={e => setStatusForm(f => ({ ...f, treatment: e.target.value }))}
                  placeholder="Pengobatan yang diberikan..." rows={3} className="input-field resize-none" />
              </Field>
            </>
          )}
          <ModalActions submitting={saving} submitLabel="Simpan" onCancel={() => setStatusOpen(false)} />
        </form>
      </Modal>
    </div>
  );
};

export default AppointmentsPage;

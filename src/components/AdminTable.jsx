/**
 * Shared reusable components untuk halaman admin.
 * Menghilangkan duplikasi di PatientsPage, DoctorsPage, AppointmentsPage.
 */

/* ── Page Header ─────────────────────────────────────────── */
export const PageHeader = ({ title, sub, children }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      {sub && <p className="text-gray-400 text-sm mt-0.5">{sub}</p>}
    </div>
    <div className="flex items-center gap-2">{children}</div>
  </div>
);

/* ── Primary / Secondary Button ──────────────────────────── */
export const Btn = ({ onClick, disabled, className = '', children, type = 'button' }) => (
  <button type={type} onClick={onClick} disabled={disabled}
    className={`inline-flex items-center justify-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}>
    {children}
  </button>
);

/* ── Search bar ──────────────────────────────────────────── */
export const SearchBar = ({ value, onChange, placeholder = 'Cari...' }) => (
  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
    <div className="relative max-w-sm">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
        fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
      </svg>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2eaa4e] focus:border-transparent" />
    </div>
  </div>
);

/* ── Filter pill buttons ─────────────────────────────────── */
export const FilterPills = ({ options, active, onChange }) => (
  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-2">
    {options.map(({ value, label }) => (
      <button key={value} onClick={() => onChange(value)}
        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
          active === value
            ? 'bg-[#2eaa4e] text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}>
        {label}
      </button>
    ))}
  </div>
);

/* ── Table wrapper ───────────────────────────────────────── */
export const TableWrap = ({ loading, children }) => (
  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
    {loading ? (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-[#2eaa4e]" />
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">{children}</table>
      </div>
    )}
  </div>
);

/* ── Table header cells ──────────────────────────────────── */
export const THead = ({ cols }) => (
  <thead className="bg-gray-50 border-b border-gray-100">
    <tr>
      {cols.map((c) => (
        <th key={c.label}
          className={`py-3 px-4 text-gray-500 font-medium text-xs uppercase tracking-wide ${c.right ? 'text-right' : 'text-left'}`}>
          {c.label}
        </th>
      ))}
    </tr>
  </thead>
);

/* ── Empty row ───────────────────────────────────────────── */
export const EmptyRow = ({ colSpan, text }) => (
  <tr>
    <td colSpan={colSpan} className="text-center py-14 text-gray-400">{text}</td>
  </tr>
);

/* ── Avatar cell ─────────────────────────────────────────── */
export const AvatarCell = ({ src, name }) => (
  src ? (
    <img src={src} alt={name}
      className="w-9 h-9 rounded-full object-cover border border-gray-100" />
  ) : (
    <div className="w-9 h-9 rounded-full bg-[#2eaa4e]/10 flex items-center justify-center text-[#2eaa4e] font-bold text-sm border border-[#2eaa4e]/20">
      {name?.charAt(0).toUpperCase() || '?'}
    </div>
  )
);

/* ── Action buttons (Edit + Delete) ─────────────────────── */
export const RowActions = ({ onEdit, onDelete }) => (
  <div className="flex items-center justify-end gap-1.5">
    <button onClick={onEdit}
      className="text-xs font-semibold px-3 py-1.5 rounded-lg text-[#2eaa4e] hover:bg-[#2eaa4e]/10 transition-colors">
      Edit
    </button>
    <button onClick={onDelete}
      className="text-xs font-semibold px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
      Hapus
    </button>
  </div>
);

/* ── Form field wrapper ──────────────────────────────────── */
export const Field = ({ label, hint, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
    {children}
    {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
  </div>
);

/* ── Modal form action row ───────────────────────────────── */
export const ModalActions = ({ submitting, submitLabel, onCancel }) => (
  <div className="flex gap-3 pt-2">
    <button type="submit" disabled={submitting} className="btn-primary flex-1">
      {submitting ? 'Menyimpan...' : submitLabel}
    </button>
    <button type="button" onClick={onCancel} className="btn-secondary flex-1">Batal</button>
  </div>
);

/* ── Spinner loader (inline) ─────────────────────────────── */
export const Spinner = ({ className = 'w-4 h-4' }) => (
  <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
  </svg>
);

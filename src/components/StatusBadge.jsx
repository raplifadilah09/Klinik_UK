import React from 'react';

const STATUS = {
  pending:   { label: 'Menunggu',     cls: 'bg-yellow-100 text-yellow-700' },
  confirmed: { label: 'Dikonfirmasi', cls: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Selesai',      cls: 'bg-[#2eaa4e]/10 text-[#1b7a38]' },
  cancelled: { label: 'Dibatalkan',   cls: 'bg-red-100 text-red-600' },
};

const StatusBadge = ({ status }) => {
  const s = STATUS[status] ?? { label: status, cls: 'bg-gray-100 text-gray-600' };
  return (
    <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${s.cls}`}>
      {s.label}
    </span>
  );
};

export default StatusBadge;

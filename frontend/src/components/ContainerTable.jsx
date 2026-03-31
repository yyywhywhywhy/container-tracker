import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = Math.ceil((new Date(dateStr) - new Date()) / 86_400_000);
  return diff;
}

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

const COLS = ['Container No.', 'Carrier', 'Origin', 'Destination', 'ETD', 'ETA', 'Arrives In', 'Status'];

export default function ContainerTable({ containers, sortKey, sortDir, onSort }) {
  const navigate = useNavigate();

  function SortHeader({ label, colKey }) {
    const active = sortKey === colKey;
    return (
      <th
        onClick={() => onSort(colKey)}
        className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:text-gray-800"
      >
        {label}
        <span className="ml-1 opacity-50">
          {active ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
        </span>
      </th>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 bg-white">
        <thead className="bg-gray-50">
          <tr>
            <SortHeader label="Container No." colKey="container_number" />
            <SortHeader label="Carrier"       colKey="carrier" />
            <SortHeader label="Origin"        colKey="origin_port" />
            <SortHeader label="Destination"   colKey="destination_port" />
            <SortHeader label="ETD"           colKey="etd" />
            <SortHeader label="ETA"           colKey="eta" />
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Arrives In</th>
            <SortHeader label="Status"        colKey="status" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {containers.map((c) => {
            const days = daysUntil(c.eta);
            return (
              <tr
                key={c.id}
                onClick={() => navigate(`/containers/${c.id}`)}
                className="hover:bg-brand-50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3 font-mono text-sm font-semibold text-brand-700">{c.container_number}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{c.carrier || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{c.origin_port || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{c.destination_port || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{fmt(c.etd)}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{fmt(c.eta)}</td>
                <td className="px-4 py-3 text-sm">
                  {days !== null && days > 0 ? (
                    <span className="text-brand-700 font-medium">{days}d</span>
                  ) : days !== null && days <= 0 ? (
                    <span className="text-gray-400 text-xs">Arrived</span>
                  ) : '—'}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={c.status} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

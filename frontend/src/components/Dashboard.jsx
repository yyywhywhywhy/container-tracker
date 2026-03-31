const STAT_CONFIG = [
  { label: 'Total Containers', key: 'total',      color: 'bg-brand-50  border-brand-200  text-brand-700' },
  { label: 'In Transit',       key: 'inTransit',  color: 'bg-blue-50   border-blue-200   text-blue-700' },
  { label: 'Delayed',          key: 'delayed',    color: 'bg-red-50    border-red-200    text-red-700' },
  { label: 'Delivered',        key: 'delivered',  color: 'bg-green-50  border-green-200  text-green-700' },
];

export default function Dashboard({ containers }) {
  const stats = {
    total:      containers.length,
    inTransit:  containers.filter((c) => c.status === 'In Transit').length,
    delayed:    containers.filter((c) => c.status === 'Delayed').length,
    delivered:  containers.filter((c) => c.status === 'Delivered').length,
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STAT_CONFIG.map(({ label, key, color }) => (
        <div key={key} className={`rounded-xl border p-5 ${color}`}>
          <p className="text-sm font-medium opacity-75">{label}</p>
          <p className="text-3xl font-bold mt-1">{stats[key]}</p>
        </div>
      ))}
    </div>
  );
}

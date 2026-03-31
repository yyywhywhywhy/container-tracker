const STATUSES = ['', 'Booked', 'In Transit', 'At Port', 'Delivered', 'Delayed'];

export default function FilterBar({ search, status, onSearch, onStatus }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <input
        type="text"
        placeholder="Search by container no. or port…"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
      />
      <select
        value={status}
        onChange={(e) => onStatus(e.target.value)}
        className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s || 'All Statuses'}
          </option>
        ))}
      </select>
    </div>
  );
}

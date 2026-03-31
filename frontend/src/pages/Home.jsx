import { useState, useEffect, useMemo } from 'react';
import Dashboard from '../components/Dashboard.jsx';
import ContainerTable from '../components/ContainerTable.jsx';
import FilterBar from '../components/FilterBar.jsx';
import { DashboardSkeleton, TableSkeleton } from '../components/LoadingSkeleton.jsx';
import { getContainers } from '../api/containers.js';

function EmptyState({ search, status }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
      <svg className="w-16 h-16 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM4 7V5a2 2 0 012-2h12a2 2 0 012 2v2" />
      </svg>
      <p className="text-lg font-semibold">No containers found</p>
      <p className="text-sm mt-1">
        {search || status ? 'Try adjusting your filters.' : 'Add your first container to get started.'}
      </p>
    </div>
  );
}

export default function Home() {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [status, setStatus]         = useState('');
  const [sortKey, setSortKey]       = useState('eta');
  const [sortDir, setSortDir]       = useState('asc');

  useEffect(() => {
    getContainers()
      .then((res) => setContainers(res.data ?? []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function handleSort(key) {
    setSortDir((d) => (sortKey === key ? (d === 'asc' ? 'desc' : 'asc') : 'asc'));
    setSortKey(key);
  }

  const filtered = useMemo(() => {
    let list = containers;
    if (status) list = list.filter((c) => c.status === status);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.container_number?.toLowerCase().includes(q) ||
          c.origin_port?.toLowerCase().includes(q) ||
          c.destination_port?.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => {
      const av = a[sortKey] ?? '';
      const bv = b[sortKey] ?? '';
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [containers, search, status, sortKey, sortDir]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {loading ? (
        <>
          <DashboardSkeleton />
          <TableSkeleton />
        </>
      ) : (
        <>
          <Dashboard containers={containers} />
          <FilterBar search={search} status={status} onSearch={setSearch} onStatus={setStatus} />
          {filtered.length === 0 ? (
            <EmptyState search={search} status={status} />
          ) : (
            <ContainerTable
              containers={filtered}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
            />
          )}
        </>
      )}
    </div>
  );
}

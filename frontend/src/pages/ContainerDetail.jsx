import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getContainer, deleteContainer } from '../api/containers.js';
import StatusBadge from '../components/StatusBadge.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import { useToast } from '../context/ToastContext.jsx';

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function daysDelayed(etaStr) {
  if (!etaStr) return 0;
  return Math.ceil((new Date() - new Date(etaStr)) / 86_400_000);
}

function Row({ label, value }) {
  return (
    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4 border-b border-gray-100 last:border-0">
      <dt className="text-sm font-medium text-gray-500">{label}</dt>
      <dd className="mt-1 sm:mt-0 sm:col-span-2 text-sm text-gray-900">{value || '—'}</dd>
    </div>
  );
}

export default function ContainerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [container, setContainer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getContainer(id)
      .then((res) => setContainer(res.data))
      .catch(() => toast('Failed to load container', 'error'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!confirm('Delete this container?')) return;
    try {
      await deleteContainer(id);
      toast('Container deleted');
      navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-48 bg-gray-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!container) {
    return <div className="text-center py-20 text-gray-400">Container not found.</div>;
  }

  const delayed = container.status === 'Delayed';
  const daysLate = delayed ? daysDelayed(container.eta) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <button onClick={() => navigate(-1)} className="text-sm text-gray-400 hover:text-gray-600 mb-1">← Back</button>
          <h1 className="text-2xl font-bold font-mono text-gray-900">{container.container_number}</h1>
          <div className="mt-1"><StatusBadge status={container.status} /></div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => navigate(`/containers/${id}/edit`)}
            className="px-4 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 transition-colors"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 border border-red-300 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Delayed warning banner */}
      {delayed && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-4">
          <svg className="w-5 h-5 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-sm font-bold text-red-700">Shipment Delayed</p>
            <p className="text-sm text-red-600">
              {daysLate > 0
                ? `This container is ${daysLate} day${daysLate !== 1 ? 's' : ''} past its estimated arrival.`
                : 'This container has been marked as delayed.'}
            </p>
          </div>
        </div>
      )}

      {/* Status timeline */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-5">Shipment Progress</h2>
        <StatusTimeline status={container.status} />
      </div>

      {/* Details */}
      <div className="bg-white rounded-xl border border-gray-200 px-6 py-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Details</h2>
        <dl>
          <Row label="Carrier"            value={container.carrier} />
          <Row label="Origin Port"        value={container.origin_port} />
          <Row label="Destination Port"   value={container.destination_port} />
          <Row label="Est. Departure (ETD)" value={fmt(container.etd)} />
          <Row label="Est. Arrival (ETA)"   value={fmt(container.eta)} />
          <Row label="Actual Departure (ATD)" value={fmt(container.atd)} />
          <Row label="Actual Arrival (ATA)"   value={fmt(container.ata)} />
          <Row label="Cargo Description"  value={container.cargo_description} />
          <Row label="Notes"              value={container.notes} />
          <Row label="Created"            value={fmt(container.created_at)} />
        </dl>
      </div>
    </div>
  );
}

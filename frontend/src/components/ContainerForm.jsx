import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createContainer, updateContainer } from '../api/containers.js';
import { useToast } from '../context/ToastContext.jsx';
import { detectCarrier } from '../utils/carrierLookup.js';

const STATUSES = ['Booked', 'In Transit', 'At Port', 'Delivered', 'Delayed'];

const EMPTY = {
  container_number: '',
  carrier: '',
  origin_port: '',
  destination_port: '',
  etd: '',
  eta: '',
  atd: '',
  ata: '',
  status: 'Booked',
  cargo_description: '',
  notes: '',
};

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500';

export default function ContainerForm({ initial }) {
  const [form, setForm]       = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [saving, setSaving]   = useState(false);
  const [looking, setLooking] = useState(false);
  const navigate = useNavigate();
  const toast    = useToast();

  function set(k) {
    return (e) => {
      const value = e.target.value;
      setForm((f) => {
        const next = { ...f, [k]: value };
        // Auto-detect carrier as user types the container number
        if (k === 'container_number') {
          const detected = detectCarrier(value);
          if (detected && !f.carrier) next.carrier = detected;
        }
        return next;
      });
    };
  }

  async function handleLookup() {
    const num = form.container_number.trim();
    if (!num) return toast('Enter a container number first', 'error');
    setLooking(true);
    try {
      const res  = await fetch(`/api/track/${encodeURIComponent(num)}`);
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error);
      const d = json.data;
      setForm((f) => ({
        ...f,
        carrier:          d.carrier          ?? f.carrier,
        origin_port:      d.origin_port      ?? f.origin_port,
        destination_port: d.destination_port ?? f.destination_port,
        etd:              d.etd              ?? f.etd,
        eta:              d.eta              ?? f.eta,
        atd:              d.atd              ?? f.atd,
        ata:              d.ata              ?? f.ata,
        status:           d.status           ?? f.status,
      }));
      toast('Tracking data loaded');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLooking(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (initial?.id) {
        await updateContainer(initial.id, form);
        toast('Container updated successfully');
      } else {
        await createContainer(form);
        toast('Container created successfully');
      }
      navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Container number + look-up button */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Container Number *">
          <div className="flex gap-2">
            <input
              required
              className={inputCls}
              value={form.container_number}
              onChange={set('container_number')}
              placeholder="MSCU1234567"
            />
            <button
              type="button"
              onClick={handleLookup}
              disabled={looking || !form.container_number.trim()}
              title="Auto-fill ETD, ETA and carrier from live tracking data"
              className="shrink-0 px-3 py-2 bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold rounded-lg hover:bg-brand-100 disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              {looking ? '⏳ Looking up…' : '🔍 Look up'}
            </button>
          </div>
          <p className="mt-1 text-xs text-gray-400">
            Carrier auto-detected from prefix · "Look up" fetches ETD / ETA live
          </p>
        </Field>

        <Field label="Carrier">
          <input
            className={inputCls}
            value={form.carrier}
            onChange={set('carrier')}
            placeholder="Auto-detected or type manually"
          />
        </Field>

        <Field label="Origin Port">
          <input className={inputCls} value={form.origin_port} onChange={set('origin_port')} placeholder="Shanghai (CNSHA)" />
        </Field>
        <Field label="Destination Port">
          <input className={inputCls} value={form.destination_port} onChange={set('destination_port')} placeholder="Los Angeles (USLAX)" />
        </Field>
        <Field label="ETD (Est. Departure)">
          <input type="date" className={inputCls} value={form.etd} onChange={set('etd')} />
        </Field>
        <Field label="ETA (Est. Arrival)">
          <input type="date" className={inputCls} value={form.eta} onChange={set('eta')} />
        </Field>
        <Field label="ATD (Actual Departure)">
          <input type="date" className={inputCls} value={form.atd} onChange={set('atd')} />
        </Field>
        <Field label="ATA (Actual Arrival)">
          <input type="date" className={inputCls} value={form.ata} onChange={set('ata')} />
        </Field>
        <Field label="Status">
          <select className={`${inputCls} bg-white`} value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>

      <Field label="Cargo Description">
        <textarea rows={2} className={inputCls} value={form.cargo_description} onChange={set('cargo_description')} />
      </Field>
      <Field label="Notes">
        <textarea rows={3} className={inputCls} value={form.notes} onChange={set('notes')} />
      </Field>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving…' : initial?.id ? 'Update Container' : 'Create Container'}
        </button>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-5 py-2 text-sm font-semibold text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

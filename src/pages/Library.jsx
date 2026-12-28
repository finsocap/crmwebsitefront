import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { PageHeader, Card, ErrorBanner, EmptyState } from '../components/UI';

export default function Library() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);

  const load = async () => {
    try { setItems((await api.listComponents({ limit: 100 })).items || []); }
    catch (e) { setErr(e); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <PageHeader title="Component Library" subtitle="Installed immutable renderer contracts (D01)" />
      <ErrorBanner error={err} onRetry={load} />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((c) => (
          <Card key={c.id} className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono font-semibold text-sm text-blue-800">{c.code}</span>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">gen {c.generation}</span>
            </div>
            <div className="text-xs text-slate-500">Locks: {c.locks?.length ? c.locks.join(', ') : 'none'}</div>
            <pre className="text-[11px] bg-slate-50 border border-slate-200 rounded p-2 overflow-x-auto">{JSON.stringify(c.schema_doc, null, 2)}</pre>
          </Card>
        ))}
      </div>
      {!items.length && <EmptyState title="No components registered" />}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Button, Input, ErrorBanner, NoticeBanner, EmptyState, fmtDate } from '../components/UI';

export default function Catalogue() {
  const { can } = useAuth();
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async () => {
    setBusy(true); setErr(null);
    try { setItems((await api.listCatalogue({ q: q || undefined, limit: 50 })).items || []); }
    catch (e) { setErr(e); } finally { setBusy(false); }
  };

  useEffect(() => { load(); }, []);

  const triggerRefresh = async (mode) => {
    try {
      const job = await api.refreshCatalogue(mode);
      setNotice(`Queued catalogue ${mode} job #${job.id} (${job.state})`);
    } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader
        title="Service Catalogue"
        subtitle="Normalized public service projection from finsocap.cloud"
        actions={can('admin') && (
          <>
            <Button variant="secondary" size="sm" onClick={() => triggerRefresh('check')}>Check diff</Button>
            <Button size="sm" onClick={() => triggerRefresh('refresh')}><RefreshCw className="w-3.5 h-3.5" /> Refresh catalogue</Button>
          </>
        )}
      />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />

      <Card className="p-4 mb-4">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 max-w-md">
          <Input placeholder="Search path or external ID…" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1" />
          <Button type="submit" variant="secondary"><Search className="w-4 h-4" /></Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">External ID</th><th className="text-left px-4 py-2.5">Category</th><th className="text-left px-4 py-2.5">Path</th><th className="text-left px-4 py-2.5">Observed</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-4 py-2.5 font-mono text-xs">{c.external_id}</td>
                <td className="px-4 py-2.5 text-xs">{c.category_key}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-blue-700">{c.path}</td>
                <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(c.observed_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!busy && !items.length && <EmptyState title="No catalogue records yet" description="Run a catalogue refresh to import public services." />}
      </Card>
    </div>
  );
}

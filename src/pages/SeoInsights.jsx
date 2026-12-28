import { useEffect, useState } from 'react';
import { RefreshCw, ScanSearch, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { PageHeader, Card, Badge, Button, Input, Select, Modal, ErrorBanner, NoticeBanner, EmptyState, fmtDate } from '../components/UI';

export function IssuesPage() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('open');
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async () => {
    try { setItems((await api.listIssues({ state: state || undefined, limit: 50 })).items || []); } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, [state]);

  const toggle = async (row) => {
    const next = row.state === 'open' ? 'ignored' : 'open';
    const reason = prompt(`Reason to mark ${next}:`);
    if (!reason) return;
    try { await api.updateIssue(row.id, next, reason); setNotice(`Issue #${row.id} → ${next}`); load(); } catch (e) { setErr(e); }
  };

  const scan = async () => {
    const rel = prompt('Release ID to scan:');
    if (!rel) return;
    try { const job = await api.runScan({ release: Number(rel), external: false }); setNotice(`Queued scan job #${job.id}`); } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader
        title="Link & SEO Issues"
        subtitle="Broken links and metadata findings for the active release"
        actions={
          <>
            <Select value={state} onChange={(e) => setState(e.target.value)} className="w-32">
              <option value="">All</option><option value="open">Open</option><option value="ignored">Ignored</option><option value="fixed">Fixed</option>
            </Select>
            <Button size="sm" onClick={scan}><ScanSearch className="w-4 h-4" /> Run scan</Button>
          </>
        }
      />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">Path</th><th className="text-left px-4 py-2.5">Target</th><th className="text-left px-4 py-2.5">Code</th><th className="text-left px-4 py-2.5">State</th><th className="text-left px-4 py-2.5">Checked</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((i) => (
              <tr key={i.id}>
                <td className="px-4 py-2.5 font-mono text-xs">{i.path}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{i.target}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{i.code}</td>
                <td className="px-4 py-2.5"><Badge value={i.state} /></td>
                <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(i.checked_at)}</td>
                <td className="px-4 py-2.5 text-right space-x-1">{i.state !== 'fixed' && <Button size="sm" variant="secondary" onClick={() => toggle(i)}>{i.state === 'open' ? 'Ignore' : 'Reopen'}</Button>}<Button size="sm" variant="ghost" onClick={async () => { if (!confirm(`Delete issue #${i.id}?`)) return; try { await api.deleteIssue(i.id); setNotice(`Deleted issue #${i.id}`); load(); } catch (e) { setErr(e); } }}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No issues found" />}
      </Card>
    </div>
  );
}

export function MetricsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400e3).toISOString().slice(0, 10);
  const [from, setFrom] = useState(weekAgo);
  const [to, setTo] = useState(today);
  const [provider, setProvider] = useState('');
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);

  const load = async () => {
    setErr(null);
    try { setItems((await api.listMetrics({ from, to, provider: provider || undefined, limit: 100 })).items || []); } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);

  return (
    <div>
      <PageHeader title="Search & Traffic" subtitle="Daily aggregate measurements from GA4 & Search Console" />
      <ErrorBanner error={err} onRetry={load} />
      <Card className="p-4 mb-4 flex flex-wrap items-end gap-3">
        <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        <Select label="Provider" value={provider} onChange={(e) => setProvider(e.target.value)} className="w-32">
          <option value="">All</option><option value="ga4">GA4</option><option value="gsc">GSC</option>
        </Select>
        <Button onClick={load}>Load</Button>
      </Card>
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">Day</th><th className="text-left px-4 py-2.5">Provider</th><th className="text-left px-4 py-2.5">Path</th><th className="text-left px-4 py-2.5">Values</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((m, i) => (
              <tr key={i}>
                <td className="px-4 py-2.5 font-mono text-xs">{String(m.day).slice(0, 10)}</td>
                <td className="px-4 py-2.5 uppercase text-xs font-semibold">{m.provider}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{m.path}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{JSON.stringify(m.values)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No metrics for this period" description="Configure GA4 or GSC in Connections and run a sync." />}
      </Card>
    </div>
  );
}

export function ConnectionsPage() {
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async () => {
    try { setItems(await api.listConnections()); } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.updateConnection(modal.provider, { property: modal.property, vaultKey: modal.vaultKey, enabled: modal.enabled });
      setNotice(`Saved ${modal.provider.toUpperCase()} connection`); setModal(null); load();
    } catch (e) { setErr(e); }
  };

  const sync = async (provider) => {
    const to = new Date().toISOString().slice(0, 10);
    const from = new Date(Date.now() - 7 * 86400e3).toISOString().slice(0, 10);
    try { const job = await api.syncConnection(provider, from, to); setNotice(`Queued sync job #${job.id}`); } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader title="Reporting Connections" subtitle="Bind approved GA4 and Google Search Console properties" />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <div className="grid md:grid-cols-2 gap-4">
        {['ga4', 'gsc'].map((prov) => {
          const c = items.find((x) => x.provider === prov);
          return (
            <Card key={prov} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold uppercase text-sm">{prov}</h3>
                <Badge value={c?.enabled ? 'ready' : 'retired'} />
              </div>
              <div className="text-xs text-slate-600">Property: <span className="font-mono">{c?.property_key || 'Not configured'}</span></div>
              <div className="text-xs text-slate-500">Last synced: {fmtDate(c?.synced_at)}</div>
              <div className="flex gap-2 pt-2">
                <Button size="sm" variant="secondary" onClick={() => setModal({ provider: prov, property: c?.property_key || '', vaultKey: '', enabled: !!c?.enabled })}>Configure</Button>
                {c?.enabled && <Button size="sm" onClick={() => sync(prov)}><RefreshCw className="w-3.5 h-3.5" /> Sync 7d</Button>}
                {c && <Button size="sm" variant="ghost" onClick={async () => { if (!confirm(`Delete ${prov.toUpperCase()} connection?`)) return; try { await api.deleteConnection(prov); setNotice(`Deleted ${prov.toUpperCase()}`); load(); } catch (e) { setErr(e); } }}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button>}
              </div>
            </Card>
          );
        })}
      </div>
      <Modal open={!!modal} title={`Configure ${modal?.provider?.toUpperCase()}`} onClose={() => setModal(null)}>
        {modal && (
          <form onSubmit={save} className="space-y-4">
            <Input label="Property ID / URL" required value={modal.property} onChange={(e) => setModal({ ...modal, property: e.target.value })} />
            <Input label="Vault secret key alias" required value={modal.vaultKey} onChange={(e) => setModal({ ...modal, vaultKey: e.target.value })} />
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={modal.enabled} onChange={(e) => setModal({ ...modal, enabled: e.target.checked })} /> Enabled</label>
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}

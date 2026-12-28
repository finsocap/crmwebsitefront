import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Rocket, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Badge, Button, Input, Modal, ErrorBanner, NoticeBanner, EmptyState, fmtDate } from '../components/UI';

export function ReviewInbox() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);
  const load = async () => {
    try { setItems((await api.listEntries({ status: 'in_review', limit: 50 })).items || []); } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);
  return (
    <div>
      <PageHeader title="Review Inbox" subtitle="Revisions waiting for editorial approval" />
      <ErrorBanner error={err} onRetry={load} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">Title</th><th className="text-left px-4 py-2.5">Kind</th><th className="text-left px-4 py-2.5">Revision</th><th className="text-left px-4 py-2.5">Updated</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 font-medium">{r.title}<div className="text-xs text-slate-400 font-mono">{r.path || '—'}</div></td>
                <td className="px-4 py-2.5 text-xs capitalize">{r.kind}</td>
                <td className="px-4 py-2.5 font-mono text-xs">#{r.revision} (v{r.seq})</td>
                <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(r.updated_at)}</td>
                <td className="px-4 py-2.5 text-right"><Link to={`/admin/entries/${r.id}`}><Button size="sm">Review</Button></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No pending reviews" description="Submitted revisions will appear here." />}
      </Card>
    </div>
  );
}

export function CalendarPage() {
  const { can } = useAuth();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ revision: '', due: '', zone: 'Asia/Kolkata' });
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async () => {
    try { setItems((await api.listSchedules({ limit: 50 })).items || []); } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    try {
      await api.createSchedule({ revision: Number(form.revision), due: new Date(form.due).toISOString(), zone: form.zone });
      setNotice('Scheduled publication'); setOpen(false); load();
    } catch (e) { setErr(e); }
  };

  const cancel = async (id) => {
    try { await api.cancelSchedule(id); setNotice(`Cancelled schedule #${id}`); load(); } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader
        title="Publishing Calendar"
        subtitle="Scheduled future publications for approved revisions"
        actions={can('publish') && <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4" /> Schedule revision</Button>}
      />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">Title</th><th className="text-left px-4 py-2.5">Revision</th><th className="text-left px-4 py-2.5">Due</th><th className="text-left px-4 py-2.5">Zone</th><th className="text-left px-4 py-2.5">State</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-2.5 font-medium">{s.title}</td>
                <td className="px-4 py-2.5 font-mono text-xs">#{s.revision}</td>
                <td className="px-4 py-2.5 text-xs">{fmtDate(s.due)}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{s.zone}</td>
                <td className="px-4 py-2.5"><Badge value={s.state} /></td>
                <td className="px-4 py-2.5 text-right">{can('publish') && s.state === 'waiting' && <Button size="sm" variant="ghost" onClick={() => cancel(s.id)}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No scheduled publications" />}
      </Card>
      <Modal open={open} title="Schedule approved revision" onClose={() => setOpen(false)}>
        <form onSubmit={create} className="space-y-4">
          <Input label="Approved Revision ID" type="number" required value={form.revision} onChange={(e) => setForm({ ...form, revision: e.target.value })} />
          <Input label="Publish at (local time)" type="datetime-local" required value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
          <Input label="IANA Timezone" required value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} />
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Schedule</Button></div>
        </form>
      </Modal>
    </div>
  );
}

export function ReleasesPage() {
  const { can } = useAuth();
  const [items, setItems] = useState([]);
  const [approved, setApproved] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedRevs, setSelectedRevs] = useState([]);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async () => {
    try {
      const [rel, app] = await Promise.all([api.listReleases({ limit: 50 }), api.listEntries({ status: 'approved', limit: 50 })]);
      setItems(rel.items || []);
      setApproved(app.items || []);
    } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);

  const live = items.find((r) => r.live);

  const publish = async (e) => {
    e.preventDefault();
    try {
      const out = await api.publishRelease({ base: live?.id ?? null, publish: selectedRevs, withdraw: [], reason });
      setNotice(`Published release #${out.id}`);
      setOpen(false); setSelectedRevs([]); setReason('');
      load();
    } catch (e) { setErr(e); }
  };

  const rollback = async (targetId) => {
    const r = prompt(`Reason for rolling back to release #${targetId}:`);
    if (!r || !live) return;
    try {
      const out = await api.rollbackRelease(targetId, live.id, r);
      setNotice(`Rolled back → new release #${out.id}`);
      load();
    } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader
        title="Release Manager"
        subtitle={live ? `Active live release: #${live.id}` : 'No live release yet'}
        actions={can('publish') && <Button onClick={() => setOpen(true)}><Rocket className="w-4 h-4" /> Publish release</Button>}
      />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">Release</th><th className="text-left px-4 py-2.5">Reason</th><th className="text-left px-4 py-2.5">Items</th><th className="text-left px-4 py-2.5">Created</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 font-mono text-xs">#{r.id} {r.live && <Badge value="published" className="ml-1" />}</td>
                <td className="px-4 py-2.5">{r.reason || '—'}</td>
                <td className="px-4 py-2.5 text-xs">{r.items}</td>
                <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(r.created_at)}</td>
                <td className="px-4 py-2.5 text-right">{can('publish') && !r.live && live && <Button size="sm" variant="secondary" onClick={() => rollback(r.id)}><RotateCcw className="w-3.5 h-3.5" /> Rollback</Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No releases yet" description="Approve a revision first, then publish your first release." />}
      </Card>

      <Modal open={open} title="Publish new release" onClose={() => setOpen(false)}>
        <form onSubmit={publish} className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-600">Select approved revisions to publish ({approved.length} available)</div>
            {approved.map((a) => (
              <label key={a.revision} className="flex items-center gap-2 text-sm p-2 rounded border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedRevs.includes(a.revision)}
                  onChange={(e) => setSelectedRevs(e.target.checked ? [...selectedRevs, a.revision] : selectedRevs.filter((x) => x !== a.revision))}
                />
                <span className="font-medium">{a.title}</span>
                <span className="text-xs font-mono text-slate-400">rev #{a.revision}</span>
              </label>
            ))}
            {!approved.length && <p className="text-xs text-slate-400">No approved revisions waiting.</p>}
          </div>
          <Input label="Release reason" required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Launch About page" />
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={!selectedRevs.length}>Publish</Button></div>
        </form>
      </Modal>
    </div>
  );
}

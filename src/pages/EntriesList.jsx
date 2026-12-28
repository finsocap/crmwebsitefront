import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Archive, RotateCcw, Search, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Badge, Button, Input, Select, Modal, ErrorBanner, NoticeBanner, EmptyState, fmtDate } from '../components/UI';

const KINDS = ['page','service','category','post','menu','header','footer','theme','settings','section','template','redirect'];

export default function EntriesList({ title, subtitle, fixedKind, allowedKinds, defaultKind = 'page' }) {
  const { can } = useAuth();
  const nav = useNavigate();
  const [items, setItems] = useState([]);
  const [next, setNext] = useState(null);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState(fixedKind || '');
  const [status, setStatus] = useState('');
  const [locale, setLocale] = useState('');
  const [archived, setArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ kind: fixedKind || defaultKind, locale: 'en-IN', title: '', path: '', sourceKey: '' });

  const load = async (cursor) => {
    setBusy(true); setErr(null);
    try {
      const res = await api.listEntries({
        q: q || undefined,
        kind: fixedKind || kind || undefined,
        status: status || undefined,
        locale: locale || undefined,
        archived: archived ? 'true' : undefined,
        limit: 25,
        cursor,
      });
      setItems(cursor ? [...items, ...res.items] : res.items);
      setNext(res.next);
    } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  useEffect(() => { setKind(fixedKind || ''); }, [fixedKind]);
  useEffect(() => { load(); }, [fixedKind, kind, status, locale, archived]);

  const onCreate = async (e) => {
    e.preventDefault();
    setErr(null);
    try {
      const created = await api.createEntry({
        kind: fixedKind || form.kind,
        locale: form.locale,
        title: form.title,
        path: form.path || undefined,
        sourceKey: form.sourceKey || undefined,
      });
      setCreateOpen(false);
      nav(`/admin/entries/${created.id}`);
    } catch (e) { setErr(e); }
  };

  const toggleArchive = async (row) => {
    try {
      await api.archiveEntry(row.id, !row.archived);
      setNotice(row.archived ? `Restored "${row.title}"` : `Archived "${row.title}"`);
      load();
    } catch (e) { setErr(e); }
  };

  const removeEntry = async (row) => {
    if (!confirm(`Permanently delete "${row.title}"?`)) return;
    try { await api.deleteEntry(row.id); setNotice(`Deleted "${row.title}"`); load(); }
    catch (e) { setErr(e); }
  };

  const kindChoices = allowedKinds || KINDS;

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={can('edit') && <Button onClick={() => { setForm({ kind: fixedKind || defaultKind, locale: 'en-IN', title: '', path: '', sourceKey: '' }); setCreateOpen(true); }}><Plus className="w-4 h-4" /> New {fixedKind || 'entry'}</Button>}
      />
      <ErrorBanner error={err} onRetry={() => load()} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />

      <Card className="p-4 mb-4 flex flex-wrap items-end gap-3">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2 flex-1 min-w-[220px]">
          <Input placeholder="Search title or path…" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1" />
          <Button type="submit" variant="secondary"><Search className="w-4 h-4" /></Button>
        </form>
        {!fixedKind && (
          <Select value={kind} onChange={(e) => setKind(e.target.value)} className="w-36">
            <option value="">All kinds</option>
            {kindChoices.map((k) => <option key={k} value={k}>{k}</option>)}
          </Select>
        )}
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
          <option value="">All statuses</option>
          {['draft','in_review','changes_requested','approved','scheduled','published'].map((s) => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
        </Select>
        <Select value={locale} onChange={(e) => setLocale(e.target.value)} className="w-28">
          <option value="">All locales</option>
          <option value="en-IN">en-IN</option>
          <option value="hi-IN">hi-IN</option>
        </Select>
        <label className="flex items-center gap-1.5 text-xs text-slate-600 py-2 cursor-pointer">
          <input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} /> Show archived
        </label>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-2.5">Title & Path</th>
                {!fixedKind && <th className="text-left px-4 py-2.5">Kind</th>}
                <th className="text-left px-4 py-2.5">Locale</th>
                <th className="text-left px-4 py-2.5">Status</th>
                <th className="text-left px-4 py-2.5">Seq</th>
                <th className="text-left px-4 py-2.5">Updated</th>
                <th className="text-right px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5">
                    <Link to={`/admin/entries/${r.id}`} className="font-medium text-blue-700 hover:underline">{r.title}</Link>
                    <div className="text-xs text-slate-400 font-mono">{r.path || r.source_key || `#${r.id}`}</div>
                  </td>
                  {!fixedKind && <td className="px-4 py-2.5 text-xs capitalize text-slate-600">{r.kind}</td>}
                  <td className="px-4 py-2.5 text-xs font-mono text-slate-600">{r.locale}</td>
                  <td className="px-4 py-2.5"><Badge value={r.status} /></td>
                  <td className="px-4 py-2.5 text-xs font-mono text-slate-500">v{r.seq}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(r.updated_at)}</td>
                  <td className="px-4 py-2.5 text-right space-x-1">
                    <Link to={`/admin/entries/${r.id}`}><Button size="sm" variant="secondary">Edit</Button></Link>
                    {can('edit') && (
                      <>
                        <Button size="sm" variant="ghost" onClick={() => toggleArchive(r)} title={r.archived ? 'Restore' : 'Archive'}>
                          {r.archived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => removeEntry(r)} title="Delete">
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!busy && !items.length && <EmptyState title="No entries found" description="Try adjusting filters or create a new entry." />}
        </div>
        {next && (
          <div className="p-3 border-t border-slate-200 text-center">
            <Button variant="secondary" size="sm" loading={busy} onClick={() => load(next)}>Load more</Button>
          </div>
        )}
      </Card>

      <Modal open={createOpen} title={`Create ${fixedKind || 'entry'}`} onClose={() => setCreateOpen(false)}>
        <form onSubmit={onCreate} className="space-y-4">
          {!fixedKind && (
            <Select label="Kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
              {kindChoices.map((k) => <option key={k} value={k}>{k}</option>)}
            </Select>
          )}
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="About Finsocap" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Locale" value={form.locale} onChange={(e) => setForm({ ...form, locale: e.target.value })}>
              <option value="en-IN">en-IN</option>
              <option value="hi-IN">hi-IN</option>
            </Select>
            <Input label="Path (optional, starts with /)" value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} placeholder="/about" />
          </div>
          <Input label="Source key (optional, for singletons/overlays)" value={form.sourceKey} onChange={(e) => setForm({ ...form, sourceKey: e.target.value })} placeholder="e.g. main-header or service-78" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create draft</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

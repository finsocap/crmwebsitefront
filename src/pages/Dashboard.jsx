import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Badge, Button, Select, ErrorBanner, fmtDate } from '../components/UI';

export default function Dashboard() {
  const { can } = useAuth();
  const [locale, setLocale] = useState('');
  const [ov, setOv] = useState(null);
  const [recent, setRecent] = useState([]);
  const [due, setDue] = useState([]);
  const [issues, setIssues] = useState([]);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setBusy(true); setErr(null);
    try {
      const [o, e, s] = await Promise.all([
        api.overview(locale || undefined),
        api.listEntries({ limit: 8, locale: locale || undefined }),
        api.listSchedules({ state: 'waiting', limit: 5 }),
      ]);
      setOv(o); setRecent(e.items || []); setDue(s.items || []);
      if (can('seo')) {
        const is = await api.listIssues({ state: 'open', limit: 5 });
        setIssues(is.items || []);
      }
    } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  useEffect(() => { load(); }, [locale]);

  const tiles = [
    { label: 'Drafts', value: ov?.drafts ?? '—', sub: 'Open & returned', to: '/admin/pages' },
    { label: 'In review', value: ov?.review ?? '—', sub: 'Awaiting approval', to: '/admin/settings' },
    { label: 'Due soon', value: ov?.due ?? '—', sub: 'Next 24 hours', to: '/admin/settings' },
    { label: 'Open SEO issues', value: ov?.open ?? '—', sub: 'Active release', to: '/admin/settings' },
    { label: 'Live release', value: ov?.release ? `#${ov.release}` : 'None', sub: 'Current production', to: '/admin/settings' },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Live editorial counts from /cms/v1/overview"
        actions={
          <>
            <Select value={locale} onChange={(e) => setLocale(e.target.value)} className="w-32">
              <option value="">All locales</option>
              <option value="en-IN">en-IN</option>
              <option value="hi-IN">hi-IN</option>
            </Select>
            <Button variant="secondary" loading={busy} onClick={load}><RefreshCw className="w-3.5 h-3.5" /> Refresh</Button>
          </>
        }
      />
      <ErrorBanner error={err} onRetry={load} />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {tiles.map(({ label, value, sub, to }) => (
          <Link key={label} to={to}>
            <Card className="p-4 hover:border-zinc-400 transition">
              <div className="text-xs text-zinc-500">{label}</div>
              <div className="text-2xl font-semibold text-zinc-950 tracking-tight mt-2">{value}</div>
              <div className="text-[11px] text-zinc-400 mt-1">{sub}</div>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between">
            <h2 className="font-semibold text-sm text-zinc-950">Recent content</h2>
            <Link to="/admin/pages" className="text-xs text-zinc-500 hover:text-zinc-950">View all →</Link>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50/70 text-[11px] text-zinc-500 border-b border-zinc-100">
              <tr><th className="text-left px-5 py-2.5 font-medium">Title</th><th className="text-left px-4 py-2.5 font-medium">Kind</th><th className="text-left px-4 py-2.5 font-medium">Status</th><th className="text-left px-4 py-2.5 font-medium">Updated</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {recent.map((r) => (
                <tr key={r.id} className="hover:bg-zinc-50/60">
                  <td className="px-5 py-3"><Link to={`/admin/entries/${r.id}`} className="font-medium text-zinc-950 hover:underline">{r.title}</Link><div className="text-[11px] text-zinc-400 font-mono">{r.path || '—'}</div></td>
                  <td className="px-4 py-3 text-xs capitalize text-zinc-600">{r.kind}</td>
                  <td className="px-4 py-3"><Badge value={r.status} /></td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{fmtDate(r.updated_at)}</td>
                </tr>
              ))}
              {!recent.length && <tr><td colSpan={4} className="px-5 py-10 text-center text-xs text-zinc-400">No entries yet.</td></tr>}
            </tbody>
          </table>
        </Card>

        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="font-semibold text-sm text-zinc-950">Scheduled</h2>
              <Link to="/admin/settings" className="text-xs text-zinc-500 hover:text-zinc-950">Settings →</Link>
            </div>
            <div className="divide-y divide-zinc-100">
              {due.map((s) => (
                <div key={s.id} className="px-5 py-3 text-xs">
                  <div className="font-medium text-zinc-900">{s.title}</div>
                  <div className="text-zinc-500 mt-0.5">{fmtDate(s.due)} · {s.zone}</div>
                </div>
              ))}
              {!due.length && <div className="px-5 py-8 text-center text-xs text-zinc-400">No scheduled publications.</div>}
            </div>
          </Card>

          {can('seo') && (
            <Card className="overflow-hidden">
              <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between">
                <h2 className="font-semibold text-sm text-zinc-950">Open SEO issues</h2>
                <Link to="/admin/settings" className="text-xs text-zinc-500 hover:text-zinc-950">View all →</Link>
              </div>
              <div className="divide-y divide-zinc-100">
                {issues.map((i) => (
                  <div key={i.id} className="px-5 py-3 text-xs flex items-center justify-between gap-2">
                    <div className="min-w-0"><div className="font-mono truncate text-zinc-900">{i.path}</div><div className="text-zinc-500 truncate">{i.target}</div></div>
                    <Badge value={i.code} />
                  </div>
                ))}
                {!issues.length && <div className="px-5 py-8 text-center text-xs text-zinc-400">No open issues.</div>}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

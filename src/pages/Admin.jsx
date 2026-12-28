import { useEffect, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { PageHeader, Card, Badge, Button, Input, Modal, ErrorBanner, NoticeBanner, EmptyState, fmtDate } from '../components/UI';

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [selRoles, setSelRoles] = useState([]);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async () => {
    try {
      const [u, r] = await Promise.all([api.listUsers({ limit: 100 }), api.listRoles()]);
      setUsers(u.items || []); setRoles(r.roles || []);
    } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);

  const invite = async (e) => {
    e.preventDefault();
    try { await api.inviteUser(email, selRoles); setNotice(`Invited ${email}`); setInviteOpen(false); setEmail(''); setSelRoles([]); load(); }
    catch (e) { setErr(e); }
  };

  const toggleEnabled = async (u) => {
    try { await api.updateUser(u.id, { enabled: !u.enabled }); setNotice(`${u.email} → ${!u.enabled ? 'enabled' : 'suspended'}`); load(); }
    catch (e) { setErr(e); }
  };

  const roleName = (id) => roles.find((r) => r.id === id)?.name || `#${id}`;

  return (
    <div>
      <PageHeader title="Staff Directory" subtitle="Manage staff access and role assignments" actions={<Button onClick={() => setInviteOpen(true)}><Plus className="w-4 h-4" /> Invite staff</Button>} />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">Email</th><th className="text-left px-4 py-2.5">Roles</th><th className="text-left px-4 py-2.5">Status</th><th className="text-left px-4 py-2.5">Created</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-2.5 font-medium">{u.email}</td>
                <td className="px-4 py-2.5 text-xs">{u.roles.map(roleName).join(', ') || '—'}</td>
                <td className="px-4 py-2.5"><Badge value={u.enabled ? 'ready' : 'blocked'} /></td>
                <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(u.created_at)}</td>
                <td className="px-4 py-2.5 text-right space-x-1"><Button size="sm" variant="secondary" onClick={() => toggleEnabled(u)}>{u.enabled ? 'Suspend' : 'Enable'}</Button><Button size="sm" variant="ghost" onClick={async () => { if (!confirm(`Delete ${u.email}?`)) return; try { await api.deleteUser(u.id); setNotice(`Deleted ${u.email}`); load(); } catch (e) { setErr(e); } }}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Modal open={inviteOpen} title="Preauthorize staff email" onClose={() => setInviteOpen(false)}>
        <form onSubmit={invite} className="space-y-4">
          <Input label="Work email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-600">Roles</div>
            {roles.map((r) => (
              <label key={r.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={selRoles.includes(r.id)} onChange={(e) => setSelRoles(e.target.checked ? [...selRoles, r.id] : selRoles.filter((x) => x !== r.id))} />
                {r.name}
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button><Button type="submit">Invite</Button></div>
        </form>
      </Modal>
    </div>
  );
}

export function RolesPage() {
  const [data, setData] = useState({ roles: [], permissions: [] });
  const [modal, setModal] = useState(null);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async () => { try { setData(await api.listRoles()); } catch (e) { setErr(e); } };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (modal.id) await api.updateRole(modal.id, modal.name, modal.grants);
      else await api.createRole(modal.name, modal.grants);
      setNotice('Saved role'); setModal(null); load();
    } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader title="Roles & Grants" subtitle="Built-in locked roles and custom least-privilege roles" actions={<Button onClick={() => setModal({ name: '', grants: ['read'] })}><Plus className="w-4 h-4" /> New role</Button>} />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.roles.map((r) => (
          <Card key={r.id} className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-sm">{r.name}</div>
              {r.locked ? <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-500">Locked</span> : <div className="flex gap-1"><Button size="sm" variant="secondary" onClick={() => setModal(r)}>Edit</Button><Button size="sm" variant="ghost" onClick={async () => { if (!confirm(`Delete role ${r.name}?`)) return; try { await api.deleteRole(r.id); setNotice(`Deleted role ${r.name}`); load(); } catch (e) { setErr(e); } }}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button></div>}
            </div>
            <div className="flex flex-wrap gap-1">
              {r.grants.map((g) => <span key={g} className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-xs">{g}</span>)}
            </div>
          </Card>
        ))}
      </div>
      <Modal open={!!modal} title={modal?.id ? 'Edit role' : 'Create role'} onClose={() => setModal(null)}>
        {modal && (
          <form onSubmit={save} className="space-y-4">
            <Input label="Role name" required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              {data.permissions.map((p) => (
                <label key={p} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={modal.grants.includes(p)} onChange={(e) => setModal({ ...modal, grants: e.target.checked ? [...modal.grants, p] : modal.grants.filter((x) => x !== p) })} />
                  {p}
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function AuditPage() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);
  const load = async () => { try { setItems((await api.listAudit({ limit: 50 })).items || []); } catch (e) { setErr(e); } };
  useEffect(() => { load(); }, []);
  return (
    <div>
      <PageHeader title="Activity Log" subtitle="Append-only audit trail for sensitive operations" />
      <ErrorBanner error={err} onRetry={load} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">When</th><th className="text-left px-4 py-2.5">Actor</th><th className="text-left px-4 py-2.5">Action</th><th className="text-left px-4 py-2.5">Target</th><th className="text-left px-4 py-2.5">Request</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(a.occurred_at)}</td>
                <td className="px-4 py-2.5 text-xs">{a.email || 'system'}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{a.action}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{a.target}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{a.request_key}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No audit events" />}
      </Card>
    </div>
  );
}

export function JobsPage() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');
  const load = async () => { try { setItems((await api.listJobs({ limit: 50 })).items || []); } catch (e) { setErr(e); } };
  useEffect(() => { load(); }, []);

  const retry = async (id) => {
    const reason = prompt('Reason to retry dead job:');
    if (!reason) return;
    try { await api.retryJob(id, reason); setNotice(`Requeued job #${id}`); load(); } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader title="Background Jobs" subtitle="Transactional outbox, media processing, scans, and syncs" />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">ID</th><th className="text-left px-4 py-2.5">Kind</th><th className="text-left px-4 py-2.5">State</th><th className="text-left px-4 py-2.5">Attempts</th><th className="text-left px-4 py-2.5">Error</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((j) => (
              <tr key={j.id}>
                <td className="px-4 py-2.5 font-mono text-xs">#{j.id}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{j.kind}</td>
                <td className="px-4 py-2.5"><Badge value={j.state} /></td>
                <td className="px-4 py-2.5 text-xs">{j.attempts}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-rose-600">{j.error_code || '—'}</td>
                <td className="px-4 py-2.5 text-right space-x-1">{j.state === 'dead' && <Button size="sm" variant="secondary" onClick={() => retry(j.id)}><RotateCcw className="w-3.5 h-3.5" /> Retry</Button>}{j.state !== 'busy' && <Button size="sm" variant="ghost" onClick={async () => { if (!confirm(`Delete job #${j.id}?`)) return; try { await api.deleteJob(j.id); setNotice(`Deleted job #${j.id}`); load(); } catch (e) { setErr(e); } }}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No jobs in queue" />}
      </Card>
    </div>
  );
}

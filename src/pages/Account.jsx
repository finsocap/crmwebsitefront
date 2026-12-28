import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Badge, Button } from '../components/UI';

export default function Account() {
  const { user, rights, logout, refresh } = useAuth();
  return (
    <div>
      <PageHeader title="My session" subtitle="Identity, granted capabilities, and active session" />
      <Card className="p-6 max-w-xl space-y-5">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><div className="text-xs text-slate-500">Email</div><div className="font-medium mt-0.5">{user?.email}</div></div>
          <div><div className="text-xs text-slate-500">Staff ID</div><div className="font-mono mt-0.5">#{user?.id}</div></div>
          <div><div className="text-xs text-slate-500">Status</div><div className="mt-1"><Badge value={user?.enabled ? 'ready' : 'blocked'} /></div></div>
          <div><div className="text-xs text-slate-500">Role IDs</div><div className="font-mono mt-0.5">{(user?.roles || []).join(', ') || '—'}</div></div>
        </div>
        <div>
          <div className="text-xs text-slate-500 mb-2">Granted permissions</div>
          <div className="flex flex-wrap gap-1.5">
            {rights.map((r) => <span key={r} className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-medium">{r}</span>)}
          </div>
        </div>
        <div className="pt-3 border-t border-slate-200 flex gap-2">
          <Button variant="secondary" onClick={refresh}>Refresh session</Button>
          <Button variant="danger" onClick={logout}>Sign out on this device</Button>
        </div>
      </Card>
    </div>
  );
}

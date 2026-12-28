import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Badge, Button, Input, Select, Textarea, Modal, ErrorBanner, NoticeBanner, EmptyState } from '../components/UI';

export function PeoplePage() {
  const { can } = useAuth();
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState(null); // null | {id?, name, bio, slug, active, version}

  const load = async () => {
    try { setItems((await api.listPeople({ limit: 100 })).items || []); } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setErr(null);
    try {
      if (modal.id) await api.updatePerson(modal.id, { name: modal.name, bio: modal.bio, slug: modal.slug, active: modal.active, version: modal.version });
      else await api.createPerson({ name: modal.name, bio: modal.bio, slug: modal.slug });
      setNotice(modal.id ? 'Updated person' : 'Created person');
      setModal(null); load();
    } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader
        title="Authors & Reviewers"
        subtitle="Public directory for blog bylines and editorial review"
        actions={can('edit') && <Button onClick={() => setModal({ name: '', bio: '', slug: '', active: true })}><Plus className="w-4 h-4" /> Add person</Button>}
      />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">Name</th><th className="text-left px-4 py-2.5">Slug</th><th className="text-left px-4 py-2.5">Status</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-2.5 font-medium">{p.name}<div className="text-xs text-slate-400 truncate max-w-md">{p.bio}</div></td>
                <td className="px-4 py-2.5 font-mono text-xs">{p.slug}</td>
                <td className="px-4 py-2.5"><Badge value={p.active ? 'ready' : 'retired'} /></td>
                <td className="px-4 py-2.5 text-right space-x-1">{can('edit') && (<><Button size="sm" variant="secondary" onClick={() => setModal(p)}>Edit</Button><Button size="sm" variant="ghost" onClick={async () => { if (!confirm(`Delete ${p.name}?`)) return; try { await api.deletePerson(p.id); setNotice(`Deleted ${p.name}`); load(); } catch (e) { setErr(e); } }}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button></>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No people yet" description="Add an author and a separate reviewer." />}
      </Card>
      <Modal open={!!modal} title={modal?.id ? 'Edit person' : 'New person'} onClose={() => setModal(null)}>
        {modal && (
          <form onSubmit={save} className="space-y-4">
            <Input label="Name" required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} />
            <Input label="Slug (lowercase-hyphen)" required value={modal.slug} onChange={(e) => setModal({ ...modal, slug: e.target.value })} />
            <Textarea label="Bio" rows={3} value={modal.bio} onChange={(e) => setModal({ ...modal, bio: e.target.value })} />
            {modal.id && (
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={modal.active} onChange={(e) => setModal({ ...modal, active: e.target.checked })} /> Active</label>
            )}
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function TermsPage() {
  const { can } = useAuth();
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState(null);

  const load = async () => {
    try { setItems((await api.listTerms({ limit: 100 })).items || []); } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setErr(null);
    try {
      if (modal.id) await api.updateTerm(modal.id, { slug: modal.slug, label: modal.label, active: modal.active, version: modal.version });
      else await api.createTerm({ kind: modal.kind, slug: modal.slug, label: modal.label });
      setNotice(modal.id ? 'Updated term' : 'Created term');
      setModal(null); load();
    } catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader
        title="Categories & Tags"
        subtitle="Blog taxonomy (independent of service topics)"
        actions={can('edit') && <Button onClick={() => setModal({ kind: 'category', slug: '', label: '', active: true })}><Plus className="w-4 h-4" /> Add term</Button>}
      />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">Label</th><th className="text-left px-4 py-2.5">Kind</th><th className="text-left px-4 py-2.5">Slug</th><th className="text-left px-4 py-2.5">Status</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-2.5 font-medium">{t.label}</td>
                <td className="px-4 py-2.5 text-xs capitalize">{t.kind}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{t.slug}</td>
                <td className="px-4 py-2.5"><Badge value={t.active ? 'ready' : 'retired'} /></td>
                <td className="px-4 py-2.5 text-right space-x-1">{can('edit') && (<><Button size="sm" variant="secondary" onClick={() => setModal(t)}>Edit</Button><Button size="sm" variant="ghost" onClick={async () => { if (!confirm(`Delete ${t.label}?`)) return; try { await api.deleteTerm(t.id); setNotice(`Deleted ${t.label}`); load(); } catch (e) { setErr(e); } }}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button></>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No terms yet" description="Create your first blog category or tag." />}
      </Card>
      <Modal open={!!modal} title={modal?.id ? 'Edit term' : 'New term'} onClose={() => setModal(null)}>
        {modal && (
          <form onSubmit={save} className="space-y-4">
            {!modal.id && (
              <Select label="Kind" value={modal.kind} onChange={(e) => setModal({ ...modal, kind: e.target.value })}>
                <option value="category">category</option>
                <option value="tag">tag</option>
              </Select>
            )}
            <Input label="Label" required value={modal.label} onChange={(e) => setModal({ ...modal, label: e.target.value })} />
            <Input label="Slug (lowercase-hyphen)" required value={modal.slug} onChange={(e) => setModal({ ...modal, slug: e.target.value })} />
            {modal.id && (
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={modal.active} onChange={(e) => setModal({ ...modal, active: e.target.checked })} /> Active</label>
            )}
            <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}

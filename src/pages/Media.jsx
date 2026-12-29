import { useEffect, useState } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { compressToWebp } from '../lib/compressImage';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Badge, Button, Input, Modal, ErrorBanner, NoticeBanner, EmptyState, fmtDate } from '../components/UI';

export default function Media() {
  const { can } = useAuth();
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [uses, setUses] = useState([]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [folder, setFolder] = useState('/');
  const [alt, setAlt] = useState('');
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async () => {
    try { setItems((await api.listMedia({ limit: 50 })).items || []); } catch (e) { setErr(e); }
  };
  useEffect(() => { load(); }, []);

  const onUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true); setErr(null);
    try {
      const webpFile = await compressToWebp(file);
      const fd = new FormData();
      fd.append('file', webpFile);
      fd.append('folder', folder || '/');
      fd.append('alt', alt);
      fd.append('caption', caption);
      const out = await api.uploadMedia(fd);
      setNotice(`Uploaded media #${out.id} (${out.state})`);
      setUploadOpen(false); setFile(null); setAlt(''); setCaption('');
      load();
    } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  const inspect = async (id) => {
    try {
      const [detail, u] = await Promise.all([api.getMedia(id), api.mediaUses(id)]);
      setSelected(detail.asset);
      setUses(u.items || []);
    } catch (e) { setErr(e); }
  };

  const saveMeta = async (e) => {
    e.preventDefault();
    try {
      await api.updateMedia(selected.id, { folder: selected.folder, alt: selected.alt, caption: selected.caption });
      setNotice(`Updated media #${selected.id}`);
      setSelected(null); load();
    } catch (e) { setErr(e); }
  };

  const retire = async (id) => {
    if (!confirm(`Retire media #${id}?`)) return;
    try { await api.retireMedia(id); setNotice(`Retired media #${id}`); setSelected(null); load(); }
    catch (e) { setErr(e); }
  };

  return (
    <div>
      <PageHeader
        title="Asset Library"
        subtitle="Upload, organize, and track media usage across revisions"
        actions={can('media') && <Button onClick={() => setUploadOpen(true)}><Upload className="w-4 h-4" /> Upload image</Button>}
      />
      <ErrorBanner error={err} onRetry={load} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr><th className="text-left px-4 py-2.5">ID</th><th className="text-left px-4 py-2.5">Folder / Alt</th><th className="text-left px-4 py-2.5">MIME & Size</th><th className="text-left px-4 py-2.5">State</th><th className="text-left px-4 py-2.5">Created</th><th className="text-right px-4 py-2.5">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50">
                <td className="px-4 py-2.5 font-mono text-xs">#{m.id}</td>
                <td className="px-4 py-2.5"><div className="font-medium">{m.alt || '(no alt text)'}</div><div className="text-xs text-slate-400 font-mono">{m.folder}</div></td>
                <td className="px-4 py-2.5 text-xs text-slate-600">{m.mime} · {(m.bytes / 1024).toFixed(1)} KB {m.width ? `· ${m.width}×${m.height}` : ''}</td>
                <td className="px-4 py-2.5"><Badge value={m.state} /></td>
                <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(m.created_at)}</td>
                <td className="px-4 py-2.5 text-right"><Button size="sm" variant="secondary" onClick={() => inspect(m.id)}>Details</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <EmptyState title="No media uploaded" description="Upload JPEG, PNG, WebP, or AVIF images (up to 15 MB)." />}
      </Card>

      <Modal open={uploadOpen} title="Upload image" onClose={() => setUploadOpen(false)}>
        <form onSubmit={onUpload} className="space-y-4">
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" required onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full text-sm" />
          <Input label="Folder" value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="/brand" />
          <Input label="Default alt text" value={alt} onChange={(e) => setAlt(e.target.value)} />
          <Input label="Caption" value={caption} onChange={(e) => setCaption(e.target.value)} />
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setUploadOpen(false)}>Cancel</Button><Button type="submit" loading={busy}>Upload</Button></div>
        </form>
      </Modal>

      <Modal open={!!selected} title={`Media #${selected?.id}`} onClose={() => setSelected(null)}>
        {selected && (
          <form onSubmit={saveMeta} className="space-y-4">
            <div className="text-xs text-slate-500 font-mono break-all">{selected.object_key}</div>
            <Input label="Folder" value={selected.folder} onChange={(e) => setSelected({ ...selected, folder: e.target.value })} />
            <Input label="Alt text" value={selected.alt} onChange={(e) => setSelected({ ...selected, alt: e.target.value })} />
            <Input label="Caption" value={selected.caption} onChange={(e) => setSelected({ ...selected, caption: e.target.value })} />
            <div className="text-xs text-slate-600">Used in {uses.length} revision(s).</div>
            <div className="flex justify-between pt-2">
              {can('media') ? <Button type="button" variant="danger" size="sm" onClick={() => retire(selected.id)}><Trash2 className="w-3.5 h-3.5" /> Retire</Button> : <span />}
              <div className="flex gap-2"><Button type="button" variant="secondary" onClick={() => setSelected(null)}>Close</Button>{can('media') && <Button type="submit">Save</Button>}</div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

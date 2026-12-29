import { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { compressToWebp } from '../lib/compressImage';
import { Button, Input, Modal } from './UI';

export default function ImagePicker({ url = '', alt = '', onChange, label = 'Image' }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [libOpen, setLibOpen] = useState(false);
  const [library, setLibrary] = useState([]);

  const handleFile = async (file) => {
    if (!file) return;
    setBusy(true); setErr('');
    try {
      const webpFile = await compressToWebp(file);
      const fd = new FormData();
      fd.append('file', webpFile);
      fd.append('folder', '/uploads');
      fd.append('alt', alt || file.name.replace(/\.[^.]+$/, ''));
      const out = await api.uploadMedia(fd);
      onChange({ url: out.url, alt: alt || file.name.replace(/\.[^.]+$/, ''), mediaId: out.id });
    } catch (e) {
      setErr(e.code === 'duplicate' ? 'Already in Media Library — click "Choose from Library" to pick it.' : (e.code || e.message));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const openLibrary = async () => {
    setLibOpen(true);
    try { setLibrary((await api.listMedia({ limit: 50 })).items || []); } catch {}
  };

  return (
    <div className="space-y-2.5">
      {label && <div className="text-xs font-medium text-zinc-700">{label}</div>}

      {url ? (
        <div className="relative inline-block group">
          <img src={url} alt={alt} className="max-h-48 rounded-lg border border-zinc-200 object-cover bg-zinc-50" />
          <button
            type="button"
            onClick={() => onChange({ url: '', alt: '' })}
            className="absolute top-2 right-2 p-1 rounded-full bg-zinc-900/80 text-white hover:bg-rose-600 cursor-pointer"
            title="Remove image"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-zinc-200 hover:border-zinc-400 rounded-xl p-6 text-center cursor-pointer bg-white transition"
        >
          {busy ? (
            <div className="flex items-center justify-center gap-2 text-xs text-zinc-500"><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</div>
          ) : (
            <>
              <Upload className="w-5 h-5 text-zinc-400 mx-auto mb-1.5" />
              <div className="text-xs font-medium text-zinc-700">Click to upload image from computer</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">PNG, JPG, WebP, AVIF (max 15 MB)</div>
            </>
          )}
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="secondary" loading={busy} onClick={() => fileRef.current?.click()}>
          <Upload className="w-3.5 h-3.5" /> Upload
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={openLibrary}>
          <ImageIcon className="w-3.5 h-3.5" /> Choose from Library
        </Button>
      </div>

      {err && <div className="text-xs text-rose-600">{err}</div>}

      <div className="grid md:grid-cols-2 gap-2.5">
        <Input label="Image URL" value={url} onChange={(e) => onChange({ url: e.target.value, alt })} placeholder="https://crm.finsocap.com/uploads/..." />
        <Input label="Alt Text (for SEO)" value={alt} onChange={(e) => onChange({ url, alt: e.target.value })} placeholder="Describe this image" />
      </div>

      <Modal open={libOpen} title="Choose from Media Library" onClose={() => setLibOpen(false)} wide>
        {library.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {library.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => { onChange({ url: m.url, alt: m.alt || alt, mediaId: m.id }); setLibOpen(false); }}
                className="border border-zinc-200 hover:border-zinc-900 rounded-lg overflow-hidden text-left transition cursor-pointer bg-zinc-50"
              >
                <img src={m.url} alt={m.alt} className="w-full h-24 object-cover" />
                <div className="p-2 text-[11px] truncate text-zinc-700">{m.alt || `Image #${m.id}`}</div>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-zinc-500 text-center py-8">No images in library yet. Click Upload to add one.</p>
        )}
      </Modal>
    </div>
  );
}

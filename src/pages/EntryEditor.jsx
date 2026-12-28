import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Send, Check, Undo2, Eye, History, SearchCheck, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Badge, Button, Input, Select, Textarea, Modal, ErrorBanner, NoticeBanner, fmtDate } from '../components/UI';

const TABS = ['General & Sections', 'SEO', 'Links & Tokens', 'Media & Services', 'Post / Redirect', 'History'];

export default function EntryEditor() {
  const { id } = useParams();
  const nav = useNavigate();
  const { can } = useAuth();
  const [tab, setTab] = useState(0);
  const [item, setItem] = useState(null);
  const [doc, setDoc] = useState(null);
  const [components, setComponents] = useState([]);
  const [history, setHistory] = useState([]);
  const [seoScore, setSeoScore] = useState(null);
  const [focusKw, setFocusKw] = useState('');
  const [previewHtml, setPreviewHtml] = useState(null);
  const [reviewModal, setReviewModal] = useState(null); // 'return' | null
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async (rev) => {
    setBusy(true); setErr(null);
    try {
      const [res, comp] = await Promise.all([api.getEntry(id, rev), api.listComponents({ limit: 100 })]);
      setItem(res.item);
      setDoc({
        ...res.document,
        sections: res.document.sections || [],
        links: res.document.links || [],
        tokens: res.document.tokens || {},
        media: res.document.media || [],
        services: res.document.services || [],
      });
      setComponents(comp.items || []);
    } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  const loadHistory = async () => {
    try { setHistory((await api.listHistory(id, { limit: 50 })).items || []); } catch (e) { setErr(e); }
  };

  useEffect(() => { load(); }, [id]);
  useEffect(() => { if (tab === 5) loadHistory(); }, [tab, id]);

  const save = async () => {
    setBusy(true); setErr(null); setNotice('');
    try {
      const out = await api.saveDraft(id, doc, item.version);
      setNotice(`Saved revision #${out.revision} (seq v${out.seq})`);
      await load();
    } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  const review = async (action, returnNote) => {
    setBusy(true); setErr(null);
    try {
      const out = await api.reviewRevision(doc.revision, action, returnNote);
      setNotice(`Revision #${out.revision} → ${out.status}`);
      setReviewModal(null); setNote('');
      await load();
    } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  const openPreview = async () => {
    setErr(null);
    try {
      const { grant } = await api.createPreview(doc.revision);
      const html = await api.renderPreview(grant, 1280);
      setPreviewHtml(html);
    } catch (e) { setErr(e); }
  };

  const runSeoCheck = async () => {
    setErr(null);
    try { setSeoScore(await api.seoCheck(doc.revision, focusKw || undefined)); } catch (e) { setErr(e); }
  };

  const restoreRev = async (revId) => {
    const reason = prompt('Reason for restoring this revision:');
    if (!reason) return;
    try {
      const out = await api.restoreRevision(id, revId, reason);
      setNotice(`Restored into new draft v${out.seq}`);
      await load();
      setTab(0);
    } catch (e) { setErr(e); }
  };

  if (!doc || !item) return <div className="p-8 text-sm text-slate-500">Loading entry…<ErrorBanner error={err} onRetry={() => load()} /></div>;

  const addSection = () => {
    const code = components[0]?.code || 'hero';
    setDoc({ ...doc, sections: [...doc.sections, { slot: `s${doc.sections.length}`, component: code, position: doc.sections.length, props: {}, style: {}, overrides: {} }] });
  };

  const updateSection = (idx, patch) => {
    const next = doc.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    setDoc({ ...doc, sections: next });
  };

  return (
    <div>
      <PageHeader
        title={doc.title || `Entry #${item.id}`}
        subtitle={`${item.kind} · ${item.locale} · rev #${doc.revision} (v${doc.seq}) · lock v${item.version}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge value={item.status} />
            <Button variant="secondary" size="sm" onClick={openPreview}><Eye className="w-3.5 h-3.5" /> Preview</Button>
            {can('edit') && <Button size="sm" loading={busy} onClick={save}><Save className="w-3.5 h-3.5" /> Save draft</Button>}
            {can('edit') && ['draft', 'changes_requested'].includes(item.status) && (
              <Button variant="secondary" size="sm" onClick={() => review('submit')}><Send className="w-3.5 h-3.5" /> Submit</Button>
            )}
            {can('review') && item.status === 'in_review' && (
              <>
                <Button size="sm" onClick={() => review('approve')}><Check className="w-3.5 h-3.5" /> Approve</Button>
                <Button variant="danger" size="sm" onClick={() => setReviewModal('return')}><Undo2 className="w-3.5 h-3.5" /> Return</Button>
              </>
            )}
          </div>
        }
      />
      <ErrorBanner error={err} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />

      <div className="flex gap-1 border-b border-slate-200 mb-5 overflow-x-auto">
        {TABS.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition cursor-pointer whitespace-nowrap ${
              tab === i ? 'border-blue-700 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <div className="space-y-5">
          <Card className="p-5 grid md:grid-cols-2 gap-4">
            <Input label="Title" value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} />
            <Input label="Path (starts with /)" value={doc.path || ''} onChange={(e) => setDoc({ ...doc, path: e.target.value || null })} placeholder="/about" />
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm">Sections ({doc.sections.length})</h2>
              <Button size="sm" variant="secondary" onClick={addSection}><Plus className="w-3.5 h-3.5" /> Add section</Button>
            </div>
            <div className="space-y-4">
              {doc.sections.map((s, idx) => (
                <div key={idx} className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex flex-wrap items-end gap-3">
                    <Input label="Slot" value={s.slot} onChange={(e) => updateSection(idx, { slot: e.target.value })} className="w-36" />
                    <Select label="Component" value={s.component} onChange={(e) => updateSection(idx, { component: e.target.value })} className="w-44">
                      {components.map((c) => <option key={c.id} value={c.code}>{c.code} (g{c.generation})</option>)}
                    </Select>
                    <Input label="Position" type="number" value={s.position} onChange={(e) => updateSection(idx, { position: Number(e.target.value) })} className="w-24" />
                    <Button size="sm" variant="ghost" onClick={() => setDoc({ ...doc, sections: doc.sections.filter((_, i) => i !== idx) })}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-3">
                    <Textarea
                      label="Props (JSON)"
                      rows={4}
                      defaultValue={JSON.stringify(s.props || {}, null, 2)}
                      onBlur={(e) => { try { updateSection(idx, { props: JSON.parse(e.target.value || '{}') }); } catch {} }}
                      className="font-mono text-xs"
                    />
                    <Textarea
                      label="Style & Responsive Overrides (JSON)"
                      rows={4}
                      defaultValue={JSON.stringify(s.style || {}, null, 2)}
                      onBlur={(e) => { try { updateSection(idx, { style: JSON.parse(e.target.value || '{}') }); } catch {} }}
                      className="font-mono text-xs"
                    />
                  </div>
                </div>
              ))}
              {!doc.sections.length && <p className="text-xs text-slate-400">No sections yet. Click "Add section" to insert a component.</p>}
            </div>
          </Card>
        </div>
      )}

      {tab === 1 && (
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-5 space-y-4">
            <Input label="SEO Title" value={doc.seo?.title || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), title: e.target.value || null } })} />
            <Textarea label="Meta Description" rows={3} value={doc.seo?.description || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), description: e.target.value || null } })} />
            <div className="grid md:grid-cols-2 gap-4">
              <Input label="Canonical URL" value={doc.seo?.canonical || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), canonical: e.target.value || null } })} placeholder="https://www.finsocap.com/..." />
              <Select label="Robots" value={doc.seo?.robots || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), robots: e.target.value || null } })}>
                <option value="">Inherit (index,follow)</option>
                <option value="index,follow">index,follow</option>
                <option value="noindex,follow">noindex,follow</option>
                <option value="noindex,nofollow">noindex,nofollow</option>
              </Select>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <Input label="Social Title" value={doc.seo?.social_title || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), social_title: e.target.value || null } })} />
              <Input label="Social Summary" value={doc.seo?.social_summary || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), social_summary: e.target.value || null } })} />
            </div>
          </Card>
          <Card className="p-5 space-y-4">
            <h3 className="font-semibold text-sm">Candidate SEO Score (E01)</h3>
            <div className="flex gap-2">
              <Input placeholder="Focus keyword…" value={focusKw} onChange={(e) => setFocusKw(e.target.value)} className="flex-1" />
              <Button size="sm" variant="secondary" onClick={runSeoCheck}><SearchCheck className="w-4 h-4" /> Check</Button>
            </div>
            {seoScore && (
              <div className="space-y-2">
                <div className="text-3xl font-bold text-blue-700">{seoScore.score}/100</div>
                {seoScore.checks.map((c) => (
                  <div key={c.code} className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                    <span className="font-mono text-slate-700">{c.code}</span>
                    <Badge value={c.ok ? 'done' : 'open'} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 2 && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="p-5 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-sm">Links ({doc.links.length})</h3>
              <Button size="sm" variant="secondary" onClick={() => setDoc({ ...doc, links: [...doc.links, { slot: `l${doc.links.length}`, label: 'Link', href: '/', position: doc.links.length }] })}><Plus className="w-3.5 h-3.5" /> Add</Button>
            </div>
            {doc.links.map((l, i) => (
              <div key={i} className="grid grid-cols-3 gap-2 items-end">
                <Input label="Label" value={l.label} onChange={(e) => setDoc({ ...doc, links: doc.links.map((x, j) => j === i ? { ...x, label: e.target.value } : x) })} />
                <Input label="Href" value={l.href || ''} onChange={(e) => setDoc({ ...doc, links: doc.links.map((x, j) => j === i ? { ...x, href: e.target.value || null } : x) })} />
                <Button size="sm" variant="ghost" onClick={() => setDoc({ ...doc, links: doc.links.filter((_, j) => j !== i) })}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button>
              </div>
            ))}
          </Card>
          <Card className="p-5">
            <Textarea
              label="Theme Tokens (JSON key → value)"
              rows={10}
              defaultValue={JSON.stringify(doc.tokens || {}, null, 2)}
              onBlur={(e) => { try { setDoc({ ...doc, tokens: JSON.parse(e.target.value || '{}') }); } catch {} }}
              className="font-mono text-xs"
            />
          </Card>
        </div>
      )}

      {tab === 3 && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="p-5">
            <Textarea
              label="Media Usage (JSON array: [{slot, media, crop, alt, decorative}])"
              rows={8}
              defaultValue={JSON.stringify(doc.media || [], null, 2)}
              onBlur={(e) => { try { setDoc({ ...doc, media: JSON.parse(e.target.value || '[]') }); } catch {} }}
              className="font-mono text-xs"
            />
          </Card>
          <Card className="p-5">
            <Input
              label="Referenced Service Catalogue IDs (comma-separated)"
              defaultValue={(doc.services || []).join(', ')}
              onBlur={(e) => setDoc({ ...doc, services: e.target.value.split(',').map((s) => Number(s.trim())).filter(Boolean) })}
            />
          </Card>
        </div>
      )}

      {tab === 4 && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="p-5 space-y-3">
            <h3 className="font-semibold text-sm">Redirect rule (for kind = redirect)</h3>
            <Select label="HTTP Status" value={doc.redirect?.status || ''} onChange={(e) => setDoc({ ...doc, redirect: e.target.value ? { status: Number(e.target.value), destination: doc.redirect?.destination || null } : null })}>
              <option value="">None</option>
              <option value="301">301 Permanent</option>
              <option value="302">302 Temporary</option>
              <option value="410">410 Gone</option>
            </Select>
            {doc.redirect && doc.redirect.status !== 410 && (
              <Input label="Destination URL" value={doc.redirect.destination || ''} onChange={(e) => setDoc({ ...doc, redirect: { ...doc.redirect, destination: e.target.value } })} placeholder="https://www.finsocap.com/..." />
            )}
          </Card>
          <Card className="p-5">
            <Textarea
              label="Article Post Metadata (JSON: {author_id, reviewer_id, summary, sources, published_on, modified_on, terms})"
              rows={8}
              defaultValue={doc.post ? JSON.stringify(doc.post, null, 2) : ''}
              onBlur={(e) => { try { setDoc({ ...doc, post: e.target.value.trim() ? JSON.parse(e.target.value) : null }); } catch {} }}
              className="font-mono text-xs"
            />
          </Card>
        </div>
      )}

      {tab === 5 && (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr><th className="text-left px-4 py-2.5">Seq</th><th className="text-left px-4 py-2.5">Title</th><th className="text-left px-4 py-2.5">Author</th><th className="text-left px-4 py-2.5">Review</th><th className="text-left px-4 py-2.5">Created</th><th className="text-right px-4 py-2.5">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((h) => (
                <tr key={h.revision}>
                  <td className="px-4 py-2.5 font-mono text-xs">v{h.seq} {h.live && <Badge value="published" className="ml-1" />}</td>
                  <td className="px-4 py-2.5 font-medium">{h.title}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">{h.author}</td>
                  <td className="px-4 py-2.5">{h.review ? <Badge value={h.review === 'approve' ? 'approved' : h.review === 'submit' ? 'in_review' : 'changes_requested'} /> : '—'}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{fmtDate(h.created_at)}</td>
                  <td className="px-4 py-2.5 text-right space-x-1">
                    <Button size="sm" variant="secondary" onClick={() => { load(h.revision); setTab(0); }}>Inspect</Button>
                    {can('edit') && <Button size="sm" variant="ghost" onClick={() => restoreRev(h.revision)}><History className="w-3.5 h-3.5" /> Restore</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={!!previewHtml} title="Sandboxed Draft Preview" onClose={() => setPreviewHtml(null)} wide>
        <iframe title="Preview" sandbox="" srcDoc={previewHtml || ''} className="w-full h-[65vh] border border-slate-200 rounded-lg bg-white" />
      </Modal>

      <Modal open={reviewModal === 'return'} title="Return revision for changes" onClose={() => setReviewModal(null)}>
        <div className="space-y-4">
          <Textarea label="Review note (required)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Explain what needs to be changed…" />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReviewModal(null)}>Cancel</Button>
            <Button variant="danger" disabled={!note.trim()} onClick={() => review('return', note)}>Return revision</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

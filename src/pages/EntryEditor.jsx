import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Save, Rocket, Eye, History, SearchCheck, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Badge, Button, Input, Select, Textarea, Modal, ErrorBanner, NoticeBanner, fmtDate } from '../components/UI';
import ImagePicker from '../components/ImagePicker';
import RichEditor from '../components/RichEditor';

const LABELS = {
  hero: 'Hero Banner',
  rich_text: 'Text / Article Body',
  image: 'Image',
  cards: 'Feature Cards',
  faq: 'FAQ List',
  cta_banner: 'Call-to-Action Banner',
  service_grid: 'Service Grid',
  contact_form: 'Contact Form',
};

function SectionFields({ section, onChange }) {
  const p = section.props || {};
  const set = (key, val) => onChange({ props: { ...p, [key]: val } });

  if (section.component === 'hero') {
    return (
      <div className="space-y-3">
        <Input label="Heading" value={p.heading || ''} onChange={(e) => set('heading', e.target.value)} placeholder="Main headline" />
        <Input label="Subheading" value={p.subheading || ''} onChange={(e) => set('subheading', e.target.value)} placeholder="Supporting subtitle" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Button text" value={p.cta?.label || ''} onChange={(e) => set('cta', { ...(p.cta || {}), label: e.target.value })} placeholder="Get Started" />
          <Input label="Button link" value={p.cta?.href || ''} onChange={(e) => set('cta', { ...(p.cta || {}), href: e.target.value })} placeholder="/contact" />
        </div>
      </div>
    );
  }
  if (section.component === 'rich_text') {
    return <RichEditor value={p.html || ''} onChange={(html) => set('html', html)} />;
  }
  if (section.component === 'cta_banner') {
    return (
      <div className="space-y-3">
        <Input label="Banner Heading" value={p.heading || ''} onChange={(e) => set('heading', e.target.value)} placeholder="Ready to get started?" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Button text" value={p.button?.label || ''} onChange={(e) => set('button', { ...(p.button || {}), label: e.target.value })} placeholder="Book a Call" />
          <Input label="Button link" value={p.button?.href || ''} onChange={(e) => set('button', { ...(p.button || {}), href: e.target.value })} placeholder="/contact" />
        </div>
      </div>
    );
  }
  if (section.component === 'service_grid') {
    return <Input label="Category Key" value={p.category || ''} onChange={(e) => set('category', e.target.value)} placeholder="e.g. goods-and-service-tax" />;
  }
  if (section.component === 'contact_form') {
    return (
      <Select label="Form Variant" value={p.variant || 'enquiry'} onChange={(e) => set('variant', e.target.value)}>
        <option value="enquiry">Direct Enquiry</option>
        <option value="callback">Callback Request</option>
      </Select>
    );
  }
  if (section.component === 'image') {
    return (
      <ImagePicker
        label=""
        url={p.url || p.slot || ''}
        alt={p.alt || ''}
        onChange={({ url, alt, mediaId }) => onChange({ props: { ...p, url, slot: url, alt, mediaId } })}
      />
    );
  }
  if (section.component === 'faq' || section.component === 'cards') {
    const list = Array.isArray(p.items) ? p.items : [];
    const k1 = section.component === 'faq' ? 'question' : 'title';
    const k2 = section.component === 'faq' ? 'answer' : 'description';
    return (
      <div className="space-y-2.5">
        {list.map((it, i) => (
          <div key={i} className="p-3 bg-white border border-zinc-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-400">Item #{i + 1}</span>
              <button type="button" onClick={() => set('items', list.filter((_, j) => j !== i))} className="text-rose-600 text-xs hover:underline cursor-pointer">Remove</button>
            </div>
            <Input placeholder={k1} value={it[k1] || ''} onChange={(e) => set('items', list.map((x, j) => j === i ? { ...x, [k1]: e.target.value } : x))} />
            <Textarea rows={2} placeholder={k2} value={it[k2] || ''} onChange={(e) => set('items', list.map((x, j) => j === i ? { ...x, [k2]: e.target.value } : x))} />
          </div>
        ))}
        <Button type="button" size="sm" variant="secondary" onClick={() => set('items', [...list, { [k1]: '', [k2]: '' }])}>
          <Plus className="w-3.5 h-3.5" /> Add {section.component === 'faq' ? 'FAQ' : 'Card'}
        </Button>
      </div>
    );
  }
  return <Input label="Text" value={p.text || ''} onChange={(e) => set('text', e.target.value)} />;
}

export default function EntryEditor() {
  const { id } = useParams();
  const { can } = useAuth();
  const [tab, setTab] = useState('content');
  const [item, setItem] = useState(null);
  const [doc, setDoc] = useState(null);
  const [components, setComponents] = useState([]);
  const [history, setHistory] = useState([]);
  const [seoScore, setSeoScore] = useState(null);
  const [focusKw, setFocusKw] = useState('');
  const [previewHtml, setPreviewHtml] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [notice, setNotice] = useState('');

  const load = async (rev) => {
    setBusy(true); setErr(null);
    try {
      const [res, comp] = await Promise.all([api.getEntry(id, rev), api.listComponents({ limit: 100 })]);
      setItem(res.item);
      const loadedSections = res.document.sections || [];
      const initialSections = !loadedSections.length && res.item.kind === 'post'
        ? [{ slot: 'body', component: 'rich_text', position: 0, props: { html: '' }, style: {}, overrides: {} }]
        : loadedSections;
      setDoc({ ...res.document, data: res.document.data || {}, sections: initialSections, links: res.document.links || [] });
      setComponents(comp.items || []);
    } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  useEffect(() => { load(); }, [id]);
  useEffect(() => {
    if (tab === 'history') api.listHistory(id, { limit: 30 }).then((r) => setHistory(r.items || [])).catch(setErr);
  }, [tab, id]);

  const saveDraft = async () => {
    setBusy(true); setErr(null); setNotice('');
    try {
      const out = await api.saveDraft(id, doc, item.version);
      setNotice(`Draft saved (v${out.seq})`);
      await load();
      return out;
    } catch (e) { setErr(e); return null; } finally { setBusy(false); }
  };

  // 1-Click Publish: save draft -> submit -> approve -> publish release
  const publishNow = async () => {
    setBusy(true); setErr(null); setNotice('');
    try {
      const saved = await api.saveDraft(id, doc, item.version);
      await api.reviewRevision(saved.revision, 'submit');
      await api.reviewRevision(saved.revision, 'approve');
      const rels = await api.listReleases({ limit: 5 });
      const live = (rels.items || []).find((r) => r.live);
      const rel = await api.publishRelease({
        base: live?.id ?? null,
        publish: [saved.revision],
        withdraw: [],
        reason: `Published "${doc.title}"`,
      });
      setNotice(`Published live! (Release #${rel.id})`);
      await load();
    } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  const openPreview = async () => {
    try {
      const { grant } = await api.createPreview(doc.revision);
      setPreviewHtml(await api.renderPreview(grant, 1280));
    } catch (e) { setErr(e); }
  };

  const runSeoCheck = async () => {
    try { setSeoScore(await api.seoCheck(doc.revision, focusKw || undefined)); } catch (e) { setErr(e); }
  };

  const restoreRev = async (revId) => {
    if (!confirm('Restore this older version as a new draft?')) return;
    try {
      await api.restoreRevision(id, revId, 'Restored from history');
      setNotice('Restored into new draft');
      await load(); setTab('content');
    } catch (e) { setErr(e); }
  };

  if (!doc || !item) return <div className="p-8 text-sm text-zinc-500">Loading…<ErrorBanner error={err} onRetry={() => load()} /></div>;

  const addSection = (code) => {
    setDoc({
      ...doc,
      sections: [...doc.sections, { slot: `s${Date.now().toString(36)}`, component: code, position: doc.sections.length, props: {}, style: {}, overrides: {} }],
    });
  };

  const updateSection = (idx, patch) => {
    setDoc({ ...doc, sections: doc.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)) });
  };

  return (
    <div>
      <div className="mb-3">
        <Link to="/admin/pages" className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-950">
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </Link>
      </div>

      <PageHeader
        title={doc.title || 'Untitled'}
        subtitle={`${item.kind} · ${item.locale} · v${doc.seq}`}
        actions={
          <div className="flex items-center gap-2">
            {doc.seoScore && (
              <button type="button" onClick={() => setTab('seo')} className="px-2.5 py-1 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold cursor-pointer">
                Auto SEO {doc.seoScore.score}/100
              </button>
            )}
            <Badge value={item.status} />
            <Button variant="secondary" size="sm" onClick={openPreview}><Eye className="w-3.5 h-3.5" /> Preview</Button>
            {can('edit') && <Button variant="secondary" size="sm" loading={busy} onClick={saveDraft}><Save className="w-3.5 h-3.5" /> Save Draft</Button>}
            {can('publish') && <Button size="sm" loading={busy} onClick={publishNow}><Rocket className="w-3.5 h-3.5" /> Publish</Button>}
          </div>
        }
      />

      <ErrorBanner error={err} />
      <NoticeBanner message={notice} onClose={() => setNotice('')} />

      <div className="flex gap-1 border-b border-zinc-200 mb-6">
        {[['content', 'Content'], ['seo', 'SEO'], ['history', 'History']].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition cursor-pointer ${
              tab === k ? 'border-zinc-950 text-zinc-950' : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'content' && (
        <div className="space-y-5 max-w-4xl">
          <Card className="p-5 grid md:grid-cols-2 gap-4">
            <Input label="Title" value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} />
            <Input label="URL Path" value={doc.path || ''} onChange={(e) => setDoc({ ...doc, path: e.target.value || null })} placeholder="/about" />
          </Card>

          {item.kind === 'post' && (
            <Card className="p-5 space-y-4">
              <Select
                label="Blog Category"
                value={doc.data?.category || 'Compliance & Tax'}
                onChange={(e) => setDoc({ ...doc, data: { ...(doc.data || {}), category: e.target.value } })}
              >
                {['Compliance & Tax', 'GST', 'Income Tax', 'Business Registration', 'Banking & Finance', 'Accounting & Bookkeeping', 'MSME & Startups'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
              <ImagePicker
                label="Featured Blog Image"
                url={doc.data?.featuredImage || ''}
                alt={doc.data?.featuredAlt || ''}
                onChange={({ url, alt }) => setDoc({ ...doc, data: { ...(doc.data || {}), featuredImage: url, featuredAlt: alt } })}
              />
              <Textarea
                label="Short Summary / Excerpt"
                rows={2}
                value={doc.data?.summary || ''}
                onChange={(e) => setDoc({ ...doc, data: { ...(doc.data || {}), summary: e.target.value } })}
                placeholder="1–2 sentence summary shown on blog cards"
              />
            </Card>
          )}

          {item.kind === 'redirect' ? (
            <Card className="p-5 space-y-4">
              <Select label="Redirect Type" value={doc.redirect?.status || 301} onChange={(e) => setDoc({ ...doc, redirect: { status: Number(e.target.value), destination: doc.redirect?.destination || null } })}>
                <option value={301}>301 Permanent Redirect</option>
                <option value={302}>302 Temporary Redirect</option>
                <option value={410}>410 Page Removed (Gone)</option>
              </Select>
              {(doc.redirect?.status || 301) !== 410 && (
                <Input label="Destination URL" value={doc.redirect?.destination || ''} onChange={(e) => setDoc({ ...doc, redirect: { status: doc.redirect?.status || 301, destination: e.target.value } })} placeholder="https://www.finsocap.com/new-page" />
              )}
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-zinc-950">Page Sections ({doc.sections.length})</h2>
                <div className="flex flex-wrap gap-1.5">
                  {components.map((c) => (
                    <Button key={c.id} size="sm" variant="secondary" onClick={() => addSection(c.code)}>
                      <Plus className="w-3 h-3" /> {LABELS[c.code] || c.code}
                    </Button>
                  ))}
                </div>
              </div>

              {doc.sections.map((s, idx) => (
                <Card key={s.slot || idx} className="p-5 space-y-3 bg-zinc-50/40">
                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2.5">
                    <span className="text-xs font-semibold text-zinc-900">{LABELS[s.component] || s.component}</span>
                    <button
                      type="button"
                      onClick={() => setDoc({ ...doc, sections: doc.sections.filter((_, i) => i !== idx) })}
                      className="text-zinc-400 hover:text-rose-600 cursor-pointer"
                      title="Remove section"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <SectionFields section={s} onChange={(patch) => updateSection(idx, patch)} />
                </Card>
              ))}

              {!doc.sections.length && (
                <Card className="p-8 text-center text-xs text-zinc-400">
                  No sections yet — click any button above (like "Hero Banner" or "Text / Article Body") to add content.
                </Card>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'seo' && (
        <div className="grid lg:grid-cols-3 gap-6 max-w-5xl">
          <div className="lg:col-span-2 space-y-5">
            <Card className="p-5 bg-zinc-50/60 space-y-1">
              <div className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider mb-2">Google Search Preview (Auto-generated)</div>
              <div className="text-xs text-emerald-700 font-mono truncate">{doc.seo?.canonical || `https://www.finsocap.com${doc.path || '/'}`}</div>
              <div className="text-lg font-medium text-blue-700 leading-snug">{doc.seo?.title || doc.title}</div>
              <div className="text-xs text-zinc-600 leading-relaxed">{doc.seo?.description || doc.data?.summary || 'Auto-generated on save/publish.'}</div>
            </Card>

            <Card className="p-5 space-y-4">
              <div className="text-xs text-zinc-500">SEO is generated automatically on every save &amp; publish. Edit below only if you want to override.</div>
              <Input label="SEO Title" value={doc.seo?.title || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), title: e.target.value || null } })} placeholder="Auto-generated from title" />
              <Textarea label="Meta Description" rows={3} value={doc.seo?.description || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), description: e.target.value || null } })} placeholder="Auto-generated from summary / article" />
              <div className="grid md:grid-cols-2 gap-4">
                <Input label="Canonical URL" value={doc.seo?.canonical || ''} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), canonical: e.target.value || null } })} placeholder="Auto-generated from URL path" />
                <Select label="Google Indexing" value={doc.seo?.robots || 'index,follow'} onChange={(e) => setDoc({ ...doc, seo: { ...(doc.seo || {}), robots: e.target.value } })}>
                  <option value="index,follow">Index &amp; Follow (default)</option>
                  <option value="noindex,follow">Noindex, Follow</option>
                  <option value="noindex,nofollow">Noindex, Nofollow</option>
                </Select>
              </div>
            </Card>
          </div>

          <Card className="p-5 space-y-4 h-fit">
            <div>
              <div className="text-xs font-medium text-zinc-500">Auto-SEO Score</div>
              <div className="text-4xl font-bold text-zinc-950 mt-1">
                {doc.seoScore?.score ?? '—'}<span className="text-sm font-normal text-zinc-400">/100</span>
              </div>
            </div>
            <div className="space-y-2">
              {(doc.seoScore?.checks || []).map((c) => (
                <div key={c.code} className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-zinc-100 last:border-0">
                  <div>
                    <div className="text-zinc-800 font-medium">{c.label}</div>
                    <div className="text-[11px] text-zinc-400 truncate max-w-[160px]">{c.value}</div>
                  </div>
                  <Badge value={c.ok ? 'done' : 'open'} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'history' && (
        <Card className="overflow-hidden max-w-4xl">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50/70 text-[11px] text-zinc-500 border-b border-zinc-100">
              <tr><th className="text-left px-4 py-2.5">Version</th><th className="text-left px-4 py-2.5">Title</th><th className="text-left px-4 py-2.5">Author</th><th className="text-left px-4 py-2.5">Date</th><th className="text-right px-4 py-2.5">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {history.map((h) => (
                <tr key={h.revision}>
                  <td className="px-4 py-2.5 font-mono text-xs">v{h.seq} {h.live && <Badge value="published" className="ml-1" />}</td>
                  <td className="px-4 py-2.5 font-medium">{h.title}</td>
                  <td className="px-4 py-2.5 text-xs text-zinc-500">{h.author}</td>
                  <td className="px-4 py-2.5 text-xs text-zinc-500">{fmtDate(h.created_at)}</td>
                  <td className="px-4 py-2.5 text-right space-x-1">
                    <Button size="sm" variant="secondary" onClick={() => { load(h.revision); setTab('content'); }}>View</Button>
                    {can('edit') && <Button size="sm" variant="ghost" onClick={() => restoreRev(h.revision)}><History className="w-3.5 h-3.5" /> Restore</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={!!previewHtml} title="Draft Preview" onClose={() => setPreviewHtml(null)} wide>
        <iframe title="Preview" sandbox="" srcDoc={previewHtml || ''} className="w-full h-[65vh] border border-zinc-200 rounded-lg bg-white" />
      </Modal>
    </div>
  );
}

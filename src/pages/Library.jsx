import { useEffect, useState } from 'react';
import { Code2, Lock } from 'lucide-react';
import { api } from '../api/client';
import { PageHeader, Card, ErrorBanner, EmptyState } from '../components/UI';

const LABELS = {
  hero: { name: 'Hero Banner', desc: 'Top page banner with headline, subheading, and primary button.' },
  rich_text: { name: 'Rich Text', desc: 'Formatted text content block with headings, lists, and links.' },
  image: { name: 'Image', desc: 'Single image block linked to a media slot.' },
  cards: { name: 'Cards', desc: 'Grid of content cards for features, highlights, or benefits.' },
  faq: { name: 'FAQ', desc: 'Expandable list of frequently asked questions and answers.' },
  cta_banner: { name: 'CTA Banner', desc: 'Call-to-action strip with a heading and action button.' },
  service_grid: { name: 'Service Grid', desc: 'Displays services automatically filtered by category.' },
  contact_form: { name: 'Contact Form', desc: 'Lead capture and enquiry form.' },
};

const TYPE_LABELS = {
  string: 'Text',
  number: 'Number',
  integer: 'Number',
  boolean: 'Yes / No',
  array: 'List',
  object: 'Group',
};

const formatName = (code) =>
  LABELS[code]?.name ||
  String(code || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

export default function Library() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);
  const [openJson, setOpenJson] = useState({});

  const load = async () => {
    try { setItems((await api.listComponents({ limit: 100 })).items || []); }
    catch (e) { setErr(e); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <PageHeader title="Component Library" subtitle="Ready-made page sections available in the Page Editor" />
      <ErrorBanner error={err} onRetry={load} />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((c) => {
          const meta = LABELS[c.code];
          const props = c.schema_doc?.properties ? Object.entries(c.schema_doc.properties) : [];
          const showRaw = Boolean(openJson[c.id]);

          return (
            <Card key={c.id} className="p-4 flex flex-col justify-between gap-3">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm text-zinc-950">{formatName(c.code)}</h3>
                    {meta?.desc && <p className="text-xs text-zinc-500 mt-0.5">{meta.desc}</p>}
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600 font-medium shrink-0">
                    v{c.generation}
                  </span>
                </div>

                {props.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-zinc-400 uppercase tracking-wide">Fields</div>
                    <div className="flex flex-wrap gap-1.5">
                      {props.map(([key, def]) => (
                        <span
                          key={key}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-zinc-50 border border-zinc-200 text-xs text-zinc-700"
                        >
                          <span className="font-medium capitalize">{key.replace(/_/g, ' ')}</span>
                          <span className="text-[10px] text-zinc-400">
                            {TYPE_LABELS[def?.type] || def?.type || 'Value'}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {c.locks?.length > 0 && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Locked fields: {c.locks.join(', ')}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setOpenJson((prev) => ({ ...prev, [c.id]: !prev[c.id] }))}
                  className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{showRaw ? 'Hide technical schema' : 'Technical schema'}</span>
                </button>
                {showRaw && (
                  <pre className="mt-2 text-[11px] bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 overflow-x-auto text-zinc-700">
                    {JSON.stringify(c.schema_doc, null, 2)}
                  </pre>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      {!items.length && <EmptyState title="No components registered" />}
    </div>
  );
}

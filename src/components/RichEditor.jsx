import { useEffect, useRef, useState } from 'react';
import { Bold, Italic, Underline, Heading2, Heading3, List, ListOrdered, Quote, Link2, ImagePlus, Loader2 } from 'lucide-react';
import { api } from '../api/client';

export default function RichEditor({ value = '', onChange, placeholder = 'Start writing your article here…' }) {
  const editorRef = useRef(null);
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    onChange(editorRef.current?.innerHTML || '');
  };

  const insertLink = () => {
    const url = prompt('Enter link URL (https://... or /path):');
    if (url) exec('createLink', url);
  };

  const insertImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', '/blog');
      fd.append('alt', file.name.replace(/\.[^.]+$/, ''));
      const out = await api.uploadMedia(fd);
      exec('insertHTML', `<p><img src="${out.url}" alt="${file.name.replace(/\.[^.]+$/, '')}" style="max-width:100%;border-radius:8px;margin:12px 0;" /></p>`);
    } catch (e) {
      alert(`Upload failed: ${e.code || e.message}`);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const Tool = ({ onClick, title, children }) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      title={title}
      className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950 transition cursor-pointer"
    >
      {children}
    </button>
  );

  return (
    <div className="border border-zinc-200 rounded-xl overflow-hidden bg-white">
      <div className="flex flex-wrap items-center gap-0.5 px-2.5 py-2 border-b border-zinc-200 bg-zinc-50/80">
        <Tool onClick={() => exec('formatBlock', 'H2')} title="Heading 2"><Heading2 className="w-4 h-4" /></Tool>
        <Tool onClick={() => exec('formatBlock', 'H3')} title="Heading 3"><Heading3 className="w-4 h-4" /></Tool>
        <span className="w-px h-4 bg-zinc-200 mx-1" />
        <Tool onClick={() => exec('bold')} title="Bold"><Bold className="w-4 h-4" /></Tool>
        <Tool onClick={() => exec('italic')} title="Italic"><Italic className="w-4 h-4" /></Tool>
        <Tool onClick={() => exec('underline')} title="Underline"><Underline className="w-4 h-4" /></Tool>
        <span className="w-px h-4 bg-zinc-200 mx-1" />
        <Tool onClick={() => exec('insertUnorderedList')} title="Bullet list"><List className="w-4 h-4" /></Tool>
        <Tool onClick={() => exec('insertOrderedList')} title="Numbered list"><ListOrdered className="w-4 h-4" /></Tool>
        <Tool onClick={() => exec('formatBlock', 'BLOCKQUOTE')} title="Quote"><Quote className="w-4 h-4" /></Tool>
        <span className="w-px h-4 bg-zinc-200 mx-1" />
        <Tool onClick={insertLink} title="Insert Link"><Link2 className="w-4 h-4" /></Tool>
        <Tool onClick={() => fileRef.current?.click()} title="Upload & Insert Image">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
        </Tool>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => insertImage(e.target.files?.[0])} />
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        data-placeholder={placeholder}
        className="min-h-[280px] p-4 text-sm leading-relaxed text-zinc-900 focus:outline-none [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-zinc-300 [&_blockquote]:pl-3 [&_blockquote]:text-zinc-600 [&_a]:text-blue-600 [&_a]:underline"
      />
    </div>
  );
}

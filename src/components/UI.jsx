import { useState } from 'react';
import { X, AlertCircle, CheckCircle2, Loader2, Eye, EyeOff } from 'lucide-react';

const STATUS_STYLES = {
  draft: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  in_review: 'bg-amber-50 text-amber-700 border-amber-200',
  changes_requested: 'bg-rose-50 text-rose-700 border-rose-200',
  approved: 'bg-sky-50 text-sky-700 border-sky-200',
  scheduled: 'bg-violet-50 text-violet-700 border-violet-200',
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  archived: 'bg-zinc-100 text-zinc-500 border-zinc-200',
  ready: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-sky-50 text-sky-700 border-sky-200',
  blocked: 'bg-rose-50 text-rose-700 border-rose-200',
  retired: 'bg-zinc-100 text-zinc-500 border-zinc-200',
  waiting: 'bg-amber-50 text-amber-700 border-amber-200',
  busy: 'bg-sky-50 text-sky-700 border-sky-200',
  done: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  dead: 'bg-rose-50 text-rose-700 border-rose-200',
  cancelled: 'bg-zinc-100 text-zinc-500 border-zinc-200',
  open: 'bg-rose-50 text-rose-700 border-rose-200',
  ignored: 'bg-zinc-100 text-zinc-500 border-zinc-200',
  fixed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function Badge({ value, className = '' }) {
  const cls = STATUS_STYLES[value] || 'bg-zinc-100 text-zinc-700 border-zinc-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium capitalize ${cls} ${className}`}>
      {String(value || '').replace(/_/g, ' ')}
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-xl font-semibold text-zinc-950 tracking-tight">{title}</h1>
        {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`bg-white border border-zinc-200 rounded-xl ${className}`}>{children}</div>;
}

export function Button({ variant = 'primary', size = 'md', loading, children, className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-1.5 font-medium rounded-lg transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  const sizes = { sm: 'px-2.5 py-1.5 text-xs', md: 'px-3.5 py-2 text-xs', lg: 'px-4 py-2.5 text-sm' };
  const variants = {
    primary: 'bg-zinc-900 text-white hover:bg-zinc-800',
    secondary: 'bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    ghost: 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950',
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function Input({ label, className = '', type, ...props }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <label className={`block ${className}`}>
      {label && <span className="block text-xs font-medium text-zinc-700 mb-1.5">{label}</span>}
      <div className="relative">
        <input
          type={inputType}
          className={`w-full px-3 py-1.5 text-sm bg-white border border-zinc-200 rounded-lg placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 ${isPassword ? 'pr-9' : ''}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </label>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="block text-xs font-medium text-zinc-700 mb-1.5">{label}</span>}
      <select
        className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="block text-xs font-medium text-zinc-700 mb-1.5">{label}</span>}
      <textarea
        className="w-full px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400"
        {...props}
      />
    </label>
  );
}

export function ErrorBanner({ error, onRetry }) {
  if (!error) return null;
  const msg = typeof error === 'string' ? error : `${error.code || error.message}${error.detail ? `: ${JSON.stringify(error.detail)}` : ''}`;
  return (
    <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start justify-between gap-3">
      <div className="flex items-start gap-2">
        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
        <div>
          <span className="font-medium">{msg}</span>
          {error.request && <span className="ml-2 text-[11px] text-rose-500 font-mono">req:{error.request}</span>}
        </div>
      </div>
      {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}>Retry</Button>}
    </div>
  );
}

export function NoticeBanner({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2">
      <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" /><span>{message}</span></div>
      {onClose && <button onClick={onClose} className="text-emerald-600 hover:text-emerald-800 cursor-pointer"><X className="w-3.5 h-3.5" /></button>}
    </div>
  );
}

export function Modal({ open, title, onClose, children, wide }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-[1px] flex items-center justify-center p-4" onClick={onClose}>
      <div className={`bg-white border border-zinc-200 rounded-xl shadow-lg w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] flex flex-col`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-100">
          <h3 className="font-semibold text-sm text-zinc-950">{title}</h3>
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-zinc-700 rounded-md cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="text-center py-12 px-4">
      <p className="text-sm font-medium text-zinc-900">{title}</p>
      {description && <p className="text-xs text-zinc-500 mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export const fmtDate = (d) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

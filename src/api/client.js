const BASE = (import.meta.env.VITE_API_BASE || 'https://crm.finsocap.com/cms/v1').replace(/\/$/, '');

let memToken = sessionStorage.getItem('fcms_token') || null;
let memCsrf = sessionStorage.getItem('fcms_csrf') || null;

export function setAuth(token, csrf) {
  memToken = token;
  memCsrf = csrf;
  if (token) sessionStorage.setItem('fcms_token', token); else sessionStorage.removeItem('fcms_token');
  if (csrf) sessionStorage.setItem('fcms_csrf', csrf); else sessionStorage.removeItem('fcms_csrf');
}

export function clearAuth() { setAuth(null, null); }
export function getCsrf() { return memCsrf; }

export class ApiError extends Error {
  constructor(status, code, detail, request) {
    super(code || `HTTP ${status}`);
    this.status = status;
    this.code = code;
    this.detail = detail;
    this.request = request;
  }
}

function qs(params) {
  if (!params) return '';
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export async function request(method, path, { query, body, headers = {}, raw = false, _retried = false } = {}) {
  const isForm = body instanceof FormData;
  const h = { ...headers };
  if (!isForm && body !== undefined) h['Content-Type'] = 'application/json';
  if (memToken) h['Authorization'] = `Bearer ${memToken}`;
  if (!['GET', 'HEAD'].includes(method) && memCsrf) h['X-CSRF-Token'] = memCsrf;

  const res = await fetch(`${BASE}${path}${qs(query)}`, {
    method,
    credentials: 'include',
    headers: h,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  if (res.status === 204) return null;
  const ct = res.headers.get('content-type') || '';
  if (raw || !ct.includes('application/json')) {
    const text = await res.text();
    if (!res.ok) throw new ApiError(res.status, 'http_error', text, res.headers.get('x-request-id'));
    return text;
  }
  const data = await res.json();
  if (!res.ok) {
    const e = data?.error || {};
    if (e.code === 'csrf' && !_retried && !['GET', 'HEAD'].includes(method)) {
      try {
        const me = await request('GET', '/me');
        if (me?.csrf) {
          setAuth(memToken, me.csrf);
          return request(method, path, { query, body, headers, raw, _retried: true });
        }
      } catch {}
    }
    throw new ApiError(res.status, e.code || 'error', e.detail, e.request || res.headers.get('x-request-id'));
  }
  return data;
}

export const api = {
  // Access
  login: (email, password) => request('POST', '/auth/login', { body: { email, password } }),
  me: () => request('GET', '/me'),
  logout: () => request('DELETE', '/session'),

  // Overview
  overview: (locale) => request('GET', '/overview', { query: { locale } }),

  // Content
  listEntries: (query) => request('GET', '/entries', { query }),
  createEntry: (body) => request('POST', '/entries', { body }),
  getEntry: (id, revision) => request('GET', `/entries/${id}`, { query: { revision } }),
  saveDraft: (id, body, version) => request('PUT', `/entries/${id}/draft`, { body, headers: version != null ? { 'If-Match': String(version) } : {} }),
  archiveEntry: (id, archived) => request('PATCH', `/entries/${id}`, { body: { archived } }),
  deleteEntry: (id) => request('DELETE', `/entries/${id}`),
  listHistory: (id, query) => request('GET', `/entries/${id}/history`, { query }),
  restoreRevision: (id, revision, reason) => request('POST', `/entries/${id}/restore`, { body: { revision, reason } }),
  listCatalogue: (query) => request('GET', '/catalogue', { query }),
  refreshCatalogue: (mode) => request('POST', '/catalogue/refresh', { body: { mode } }),
  listComponents: (query) => request('GET', '/components', { query }),

  // Workflow & publishing
  reviewRevision: (id, action, note) => request('POST', `/revisions/${id}/review`, { body: { action, note } }),
  createPreview: (id) => request('POST', `/revisions/${id}/preview`),
  renderPreview: (grant, width = 1280) => request('POST', '/preview/render', { body: { grant, width }, raw: true }),
  listReleases: (query) => request('GET', '/releases', { query }),
  publishRelease: (body) => request('POST', '/releases', { body }),
  rollbackRelease: (id, base, reason) => request('POST', `/releases/${id}/rollback`, { body: { base, reason } }),
  listSchedules: (query) => request('GET', '/schedules', { query }),
  createSchedule: (body) => request('POST', '/schedules', { body }),
  updateSchedule: (id, body) => request('PATCH', `/schedules/${id}`, { body }),
  cancelSchedule: (id) => request('DELETE', `/schedules/${id}`),

  // Blog
  listPeople: (query) => request('GET', '/people', { query }),
  createPerson: (body) => request('POST', '/people', { body }),
  updatePerson: (id, body) => request('PATCH', `/people/${id}`, { body }),
  deletePerson: (id) => request('DELETE', `/people/${id}`),
  listTerms: (query) => request('GET', '/terms', { query }),
  createTerm: (body) => request('POST', '/terms', { body }),
  updateTerm: (id, body) => request('PATCH', `/terms/${id}`, { body }),
  deleteTerm: (id) => request('DELETE', `/terms/${id}`),

  // Media
  listMedia: (query) => request('GET', '/media', { query }),
  uploadMedia: (formData) => request('POST', '/media', { body: formData }),
  getMedia: (id) => request('GET', `/media/${id}`),
  updateMedia: (id, body) => request('PATCH', `/media/${id}`, { body }),
  cropMedia: (id, body) => request('POST', `/media/${id}/crops`, { body }),
  mediaUses: (id, query) => request('GET', `/media/${id}/uses`, { query }),
  retireMedia: (id) => request('DELETE', `/media/${id}`),
  replaceMedia: (id, newId, targets) => request('POST', `/media/${id}/replace`, { body: { newId, targets } }),

  // SEO & Insights
  seoCheck: (revision, focus) => request('POST', '/seo/check', { body: { revision, focus } }),
  listIssues: (query) => request('GET', '/issues', { query }),
  runScan: (body) => request('POST', '/scans', { body }),
  updateIssue: (id, state, reason) => request('PATCH', `/issues/${id}`, { body: { state, reason } }),
  deleteIssue: (id) => request('DELETE', `/issues/${id}`),
  listConnections: () => request('GET', '/connections'),
  updateConnection: (provider, body) => request('PUT', `/connections/${provider}`, { body }),
  deleteConnection: (provider) => request('DELETE', `/connections/${provider}`),
  syncConnection: (provider, from, to) => request('POST', `/connections/${provider}/sync`, { body: { from, to } }),
  listMetrics: (query) => request('GET', '/metrics', { query }),

  // Admin
  listUsers: (query) => request('GET', '/users', { query }),
  inviteUser: (email, roles) => request('POST', '/users', { body: { email, roles } }),
  updateUser: (id, body) => request('PATCH', `/users/${id}`, { body }),
  deleteUser: (id) => request('DELETE', `/users/${id}`),
  listRoles: () => request('GET', '/roles'),
  createRole: (name, grants) => request('POST', '/roles', { body: { name, grants } }),
  updateRole: (id, name, grants) => request('PUT', `/roles/${id}`, { body: { name, grants } }),
  deleteRole: (id) => request('DELETE', `/roles/${id}`),
  listAudit: (query) => request('GET', '/audit', { query }),
  listJobs: (query) => request('GET', '/jobs', { query }),
  retryJob: (id, reason) => request('POST', `/jobs/${id}/retry`, { body: { reason } }),
  deleteJob: (id) => request('DELETE', `/jobs/${id}`),

  // Public
  publicManifest: (release) => request('GET', '/public/manifest', { query: { release } }),
  publicPage: (path, release) => request('GET', '/public/page', { query: { path, release } }),
};

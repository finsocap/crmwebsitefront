import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import EntriesList from './EntriesList';
import Catalogue from './Catalogue';
import Library from './Library';
import { PeoplePage, TermsPage } from './BlogAdmin';
import { ReviewInbox, CalendarPage, ReleasesPage } from './Publishing';
import { IssuesPage, MetricsPage, ConnectionsPage } from './SeoInsights';
import { UsersPage, RolesPage, AuditPage, JobsPage } from './Admin';

function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 border-b border-zinc-200 mb-6 overflow-x-auto">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`px-3.5 py-2 text-xs font-medium border-b-2 transition cursor-pointer whitespace-nowrap ${
            active === t.key ? 'border-zinc-950 text-zinc-950' : 'border-transparent text-zinc-500 hover:text-zinc-900'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function BlogHub() {
  const [tab, setTab] = useState('posts');
  return (
    <div>
      <Tabs active={tab} onChange={setTab} tabs={[
        { key: 'posts', label: 'Articles' },
        { key: 'people', label: 'Authors & Reviewers' },
        { key: 'terms', label: 'Categories & Tags' },
      ]} />
      {tab === 'posts' && <EntriesList title="Blog Articles" subtitle="Create, edit, and publish blog posts" fixedKind="post" />}
      {tab === 'people' && <PeoplePage />}
      {tab === 'terms' && <TermsPage />}
    </div>
  );
}

export function ServicesHub() {
  const [tab, setTab] = useState('catalogue');
  return (
    <div>
      <Tabs active={tab} onChange={setTab} tabs={[
        { key: 'catalogue', label: 'Service Catalogue' },
        { key: 'topics', label: 'Service Topics' },
        { key: 'overlays', label: 'Service Overlays' },
      ]} />
      {tab === 'catalogue' && <Catalogue />}
      {tab === 'topics' && <EntriesList title="Service Topics" subtitle="Category landing pages" fixedKind="category" />}
      {tab === 'overlays' && <EntriesList title="Service Overlays" subtitle="Custom copy for individual services" fixedKind="service" />}
    </div>
  );
}

export function SettingsHub() {
  const { can } = useAuth();
  const tabs = [
    { key: 'releases', label: 'Releases', perm: 'read' },
    { key: 'review', label: 'Review Inbox', perm: 'read' },
    { key: 'calendar', label: 'Schedule', perm: 'read' },
    { key: 'shell', label: 'Menus & Theme', perm: 'read' },
    { key: 'redirects', label: 'Redirects', perm: 'read' },
    { key: 'issues', label: 'SEO Issues', perm: 'seo' },
    { key: 'metrics', label: 'Analytics', perm: 'insights' },
    { key: 'connections', label: 'Connections', perm: 'admin' },
    { key: 'users', label: 'Team', perm: 'admin' },
    { key: 'roles', label: 'Roles', perm: 'admin' },
    { key: 'library', label: 'Components', perm: 'read' },
    { key: 'jobs', label: 'Jobs', perm: 'admin' },
    { key: 'audit', label: 'Audit Log', perm: 'audit' },
  ].filter((t) => can(t.perm));

  const [tab, setTab] = useState(tabs[0]?.key || 'releases');

  return (
    <div>
      <Tabs active={tab} onChange={setTab} tabs={tabs} />
      {tab === 'releases' && <ReleasesPage />}
      {tab === 'review' && <ReviewInbox />}
      {tab === 'calendar' && <CalendarPage />}
      {tab === 'shell' && <EntriesList title="Menus, Header, Footer & Theme" subtitle="Global site design and navigation" allowedKinds={['menu', 'header', 'footer', 'theme', 'settings', 'section', 'template']} defaultKind="menu" />}
      {tab === 'redirects' && <EntriesList title="Redirects" subtitle="301, 302, and 410 URL rules" fixedKind="redirect" />}
      {tab === 'issues' && <IssuesPage />}
      {tab === 'metrics' && <MetricsPage />}
      {tab === 'connections' && <ConnectionsPage />}
      {tab === 'users' && <UsersPage />}
      {tab === 'roles' && <RolesPage />}
      {tab === 'library' && <Library />}
      {tab === 'jobs' && <JobsPage />}
      {tab === 'audit' && <AuditPage />}
    </div>
  );
}

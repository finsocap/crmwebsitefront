import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Account from './pages/Account';
import Dashboard from './pages/Dashboard';
import EntriesList from './pages/EntriesList';
import EntryEditor from './pages/EntryEditor';
import Catalogue from './pages/Catalogue';
import Library from './pages/Library';
import { PeoplePage, TermsPage } from './pages/BlogAdmin';
import Media from './pages/Media';
import { ReviewInbox, CalendarPage, ReleasesPage } from './pages/Publishing';
import { IssuesPage, MetricsPage, ConnectionsPage } from './pages/SeoInsights';
import { UsersPage, RolesPage, AuditPage, JobsPage } from './pages/Admin';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading session…</div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<Protected><Layout /></Protected>}>
            <Route index element={<Navigate to="/admin/home" replace />} />
            <Route path="home" element={<Dashboard />} />
            <Route path="account" element={<Account />} />

            {/* Content */}
            <Route path="pages" element={<EntriesList title="Pages" subtitle="Routed website pages" fixedKind="page" />} />
            <Route path="services" element={<Catalogue />} />
            <Route path="categories" element={<EntriesList title="Service Topics" subtitle="Category overlays and topic hubs" fixedKind="category" />} />
            <Route path="entries/:id" element={<EntryEditor />} />

            {/* Design */}
            <Route path="library" element={<Library />} />
            <Route path="menus" element={<EntriesList title="Menus & Shell" subtitle="Navigation menus, header, and footer templates" allowedKinds={['menu', 'header', 'footer', 'section', 'template']} defaultKind="menu" />} />
            <Route path="theme" element={<EntriesList title="Theme & Settings" subtitle="Design tokens and global site settings" allowedKinds={['theme', 'settings']} defaultKind="theme" />} />

            {/* Blog */}
            <Route path="posts" element={<EntriesList title="Articles" subtitle="Blog posts and guides" fixedKind="post" />} />
            <Route path="people" element={<PeoplePage />} />
            <Route path="terms" element={<TermsPage />} />

            {/* Media */}
            <Route path="media" element={<Media />} />

            {/* Publishing */}
            <Route path="review" element={<ReviewInbox />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="releases" element={<ReleasesPage />} />

            {/* SEO & Insights */}
            <Route path="seo" element={<EntriesList title="SEO Worklist" subtitle="Inspect and optimize metadata across pages, services, categories, and posts" allowedKinds={['page', 'service', 'category', 'post', 'settings']} defaultKind="page" />} />
            <Route path="redirects" element={<EntriesList title="Redirects" subtitle="301, 302, and 410 gone path rules" fixedKind="redirect" />} />
            <Route path="issues" element={<IssuesPage />} />
            <Route path="metrics" element={<MetricsPage />} />
            <Route path="connections" element={<ConnectionsPage />} />

            {/* Administration */}
            <Route path="users" element={<UsersPage />} />
            <Route path="roles" element={<RolesPage />} />
            <Route path="audit" element={<AuditPage />} />
            <Route path="jobs" element={<JobsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin/home" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

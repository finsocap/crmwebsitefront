import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Account from './pages/Account';
import Dashboard from './pages/Dashboard';
import EntriesList from './pages/EntriesList';
import EntryEditor from './pages/EntryEditor';
import Media from './pages/Media';
import { BlogHub, ServicesHub, SettingsHub } from './pages/Hubs';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-sm text-zinc-500">Loading…</div>;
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
            <Route path="pages" element={<EntriesList title="Pages" subtitle="Website pages" fixedKind="page" />} />
            <Route path="blog" element={<BlogHub />} />
            <Route path="services" element={<ServicesHub />} />
            <Route path="media" element={<Media />} />
            <Route path="settings" element={<SettingsHub />} />
            <Route path="entries/:id" element={<EntryEditor />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin/home" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

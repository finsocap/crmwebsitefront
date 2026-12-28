import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Briefcase, FolderTree, Layers, Palette, Menu as MenuIcon,
  Newspaper, Users as PeopleIcon, Tags, Image, Inbox, Calendar, Rocket, Search,
  AlertTriangle, ArrowRightLeft, BarChart3, Plug, Shield, KeyRound, ScrollText, Cog,
  LogOut, User, Moon, PanelLeft, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { group: 'Overview', items: [
    { to: '/admin/home', label: 'Dashboard', icon: LayoutDashboard, perm: 'read' },
  ]},
  { group: 'Content', items: [
    { to: '/admin/pages', label: 'Pages', icon: FileText, perm: 'read' },
    { to: '/admin/services', label: 'Service Catalogue', icon: Briefcase, perm: 'read' },
    { to: '/admin/categories', label: 'Service Topics', icon: FolderTree, perm: 'read' },
  ]},
  { group: 'Design', items: [
    { to: '/admin/library', label: 'Component Library', icon: Layers, perm: 'read' },
    { to: '/admin/menus', label: 'Menus & Shell', icon: MenuIcon, perm: 'read' },
    { to: '/admin/theme', label: 'Theme & Tokens', icon: Palette, perm: 'read' },
  ]},
  { group: 'Blog', items: [
    { to: '/admin/posts', label: 'Articles', icon: Newspaper, perm: 'read' },
    { to: '/admin/people', label: 'Authors & Reviewers', icon: PeopleIcon, perm: 'read' },
    { to: '/admin/terms', label: 'Categories & Tags', icon: Tags, perm: 'read' },
  ]},
  { group: 'Media', items: [
    { to: '/admin/media', label: 'Asset Library', icon: Image, perm: 'read' },
  ]},
  { group: 'Publishing', items: [
    { to: '/admin/review', label: 'Review Inbox', icon: Inbox, perm: 'read' },
    { to: '/admin/calendar', label: 'Publishing Calendar', icon: Calendar, perm: 'read' },
    { to: '/admin/releases', label: 'Release Manager', icon: Rocket, perm: 'read' },
  ]},
  { group: 'SEO', items: [
    { to: '/admin/seo', label: 'SEO Worklist', icon: Search, perm: 'read' },
    { to: '/admin/redirects', label: 'Redirects', icon: ArrowRightLeft, perm: 'read' },
    { to: '/admin/issues', label: 'Link & SEO Issues', icon: AlertTriangle, perm: 'seo' },
  ]},
  { group: 'Insights', items: [
    { to: '/admin/metrics', label: 'Search & Traffic', icon: BarChart3, perm: 'insights' },
    { to: '/admin/connections', label: 'Connections', icon: Plug, perm: 'admin' },
  ]},
  { group: 'Administration', items: [
    { to: '/admin/users', label: 'Staff Directory', icon: Shield, perm: 'admin' },
    { to: '/admin/roles', label: 'Roles & Grants', icon: KeyRound, perm: 'admin' },
    { to: '/admin/audit', label: 'Activity Log', icon: ScrollText, perm: 'audit' },
    { to: '/admin/jobs', label: 'Background Jobs', icon: Cog, perm: 'admin' },
  ]},
];

export default function Layout() {
  const { user, can, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [filter, setFilter] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [openGroups, setOpenGroups] = useState(() => {
    const active = NAV.find((sec) => sec.items.some((i) => location.pathname.startsWith(i.to)));
    return { Overview: true, Content: true, ...(active ? { [active.group]: true } : {}) };
  });
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const active = NAV.find((sec) => sec.items.some((i) => location.pathname.startsWith(i.to)));
    if (active) setOpenGroups((prev) => (prev[active.group] ? prev : { ...prev, [active.group]: true }));
  }, [location.pathname]);

  const toggleGroup = (group) => setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCollapsed(false);
        setTimeout(() => searchRef.current?.focus(), 0);
      }
    };
    const onClick = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
  };

  const initials = (user?.email || 'U').slice(0, 2).toUpperCase();
  const q = filter.trim().toLowerCase();

  return (
    <div className="min-h-screen flex bg-white text-zinc-950">
      {!collapsed && (
        <aside className="w-60 shrink-0 bg-zinc-50/70 border-r border-zinc-200 flex flex-col">
          <div className="h-14 px-4 flex items-center gap-2.5 border-b border-zinc-200/80">
            <div className="w-7 h-7 rounded-lg bg-zinc-950 text-white font-semibold flex items-center justify-center text-xs">F</div>
            <span className="text-sm font-semibold tracking-tight text-zinc-950">Finsocap CMS</span>
          </div>

          <div className="px-3 pt-3 pb-2">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchRef}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-10 py-1.5 text-xs bg-white border border-zinc-200 rounded-lg placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400"
              />
              <kbd className="absolute right-2 text-[10px] text-zinc-400 font-mono">⌘K</kbd>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-2">
            {NAV.map((sec) => {
              const visible = sec.items.filter((i) => can(i.perm) && (!q || i.label.toLowerCase().includes(q)));
              if (!visible.length) return null;
              const isOpen = Boolean(q || openGroups[sec.group]);
              return (
                <div key={sec.group}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(sec.group)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/45 transition cursor-pointer"
                  >
                    <span>{sec.group}</span>
                    <ChevronRight className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="mt-0.5 space-y-0.5">
                      {visible.map(({ to, label, icon: Icon }) => (
                        <NavLink
                          key={to}
                          to={to}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition ${
                              isActive
                                ? 'bg-zinc-200/75 text-zinc-950 font-medium'
                                : 'text-zinc-600 hover:bg-zinc-200/45 hover:text-zinc-950'
                            }`
                          }
                        >
                          <Icon className="w-4 h-4 shrink-0 text-zinc-500" />
                          <span className="truncate">{label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 px-5 border-b border-zinc-200/80 bg-white flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
              title="Toggle sidebar"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>crm.finsocap.com</span>
            </div>
          </div>

          <div className="flex items-center gap-2" ref={menuRef}>
            <button
              onClick={toggleDark}
              className="p-2 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
              title="Toggle dark mode"
            >
              <Moon className="w-4 h-4" />
            </button>

            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="w-8 h-8 rounded-full bg-zinc-900 text-white text-xs font-medium flex items-center justify-center hover:bg-zinc-800 cursor-pointer"
              >
                {initials}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-zinc-200 rounded-xl shadow-lg py-1.5 z-50">
                  <div className="px-3.5 py-2.5 border-b border-zinc-100">
                    <div className="text-xs font-semibold text-zinc-950 truncate">{user?.email}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5 font-mono">Staff #{user?.id}</div>
                  </div>
                  <div className="py-1 border-b border-zinc-100">
                    <button
                      onClick={() => { setMenuOpen(false); nav('/admin/account'); }}
                      className="w-full px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5"><User className="w-3.5 h-3.5 text-zinc-500" /> Account</span>
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                    </button>
                    <button
                      onClick={() => { setMenuOpen(false); nav('/admin/home'); }}
                      className="w-full px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-zinc-500" /> Dashboard
                    </button>
                  </div>
                  <div className="py-1 border-b border-zinc-100">
                    <button
                      onClick={toggleDark}
                      className="w-full px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5"><Moon className="w-3.5 h-3.5 text-zinc-500" /> Dark mode</span>
                      <span className={`w-8 h-4.5 rounded-full p-0.5 transition ${dark ? 'bg-zinc-900' : 'bg-zinc-200'}`}>
                        <span className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${dark ? 'translate-x-3.5' : ''}`} />
                      </span>
                    </button>
                  </div>
                  <div className="pt-1">
                    <button
                      onClick={() => { setMenuOpen(false); logout(); }}
                      className="w-full px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-zinc-500" /> Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1400px] w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Newspaper, Briefcase, Image, Settings,
  LogOut, User, Moon, PanelLeft, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/admin/home', label: 'Dashboard', icon: LayoutDashboard, perm: 'read' },
  { to: '/admin/pages', label: 'Pages', icon: FileText, perm: 'read' },
  { to: '/admin/blog', label: 'Blog', icon: Newspaper, perm: 'read' },
  { to: '/admin/services', label: 'Services', icon: Briefcase, perm: 'read' },
  { to: '/admin/media', label: 'Media', icon: Image, perm: 'read' },
  { to: '/admin/settings', label: 'Settings', icon: Settings, perm: 'read' },
];

export default function Layout() {
  const { user, can, logout } = useAuth();
  const nav = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const menuRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
  };

  const initials = (user?.email || 'U').slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen flex bg-white text-zinc-950">
      {!collapsed && (
        <aside className="w-56 shrink-0 bg-zinc-50/70 border-r border-zinc-200 flex flex-col">
          <div className="h-14 px-4 flex items-center gap-2.5 border-b border-zinc-200/80">
            <div className="w-7 h-7 rounded-lg bg-zinc-950 text-white font-semibold flex items-center justify-center text-xs">F</div>
            <span className="text-sm font-semibold tracking-tight text-zinc-950">Finsocap CMS</span>
          </div>

          <nav className="flex-1 px-2.5 py-4 space-y-1">
            {NAV.filter((i) => can(i.perm)).map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${
                    isActive
                      ? 'bg-zinc-200/80 text-zinc-950 font-medium'
                      : 'text-zinc-600 hover:bg-zinc-200/45 hover:text-zinc-950'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0 text-zinc-500" />
                <span>{label}</span>
              </NavLink>
            ))}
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
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>crm.finsocap.com</span>
            </div>
          </div>

          <div className="flex items-center gap-2" ref={menuRef}>
            <button onClick={toggleDark} className="p-2 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer" title="Dark mode">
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
                    <button onClick={() => { setMenuOpen(false); nav('/admin/account'); }} className="w-full px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center justify-between cursor-pointer">
                      <span className="flex items-center gap-2.5"><User className="w-3.5 h-3.5 text-zinc-500" /> Account</span>
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                    </button>
                    <button onClick={() => { setMenuOpen(false); nav('/admin/home'); }} className="w-full px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center gap-2.5 cursor-pointer">
                      <LayoutDashboard className="w-3.5 h-3.5 text-zinc-500" /> Dashboard
                    </button>
                  </div>
                  <div className="py-1 border-b border-zinc-100">
                    <button onClick={toggleDark} className="w-full px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center justify-between cursor-pointer">
                      <span className="flex items-center gap-2.5"><Moon className="w-3.5 h-3.5 text-zinc-500" /> Dark mode</span>
                      <span className={`w-8 h-4.5 rounded-full p-0.5 transition ${dark ? 'bg-zinc-900' : 'bg-zinc-200'}`}>
                        <span className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${dark ? 'translate-x-3.5' : ''}`} />
                      </span>
                    </button>
                  </div>
                  <div className="pt-1">
                    <button onClick={() => { setMenuOpen(false); logout(); }} className="w-full px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-50 flex items-center gap-2.5 cursor-pointer">
                      <LogOut className="w-3.5 h-3.5 text-zinc-500" /> Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1320px] w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

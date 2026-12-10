import { NavLink } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import {
  LayoutDashboard, BookOpen, Users, BookPlus, RotateCcw,
  AlertTriangle, BarChart3, LogOut, Library
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/books', label: 'Books', icon: BookOpen },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/borrow', label: 'Issue Book', icon: BookPlus },
  { to: '/returns', label: 'Returns', icon: RotateCcw },
  { to: '/overdue', label: 'Overdue', icon: AlertTriangle },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

export default function Sidebar() {
  const { logout } = useLibrary();

  return (
    <aside className="w-64 bg-slate-950 text-slate-300 flex flex-col min-h-screen shrink-0">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="p-2 bg-blue-600 text-white rounded-xl">
          <Library className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">LIBRIX</h1>
          <p className="text-[11px] text-slate-400">Smart Library OS</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
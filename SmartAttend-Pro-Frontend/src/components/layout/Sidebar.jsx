import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  Calendar,
  Play,
  QrCode,
  BarChart3,
  ShieldAlert,
  ScanLine,
  History,
  GraduationCap,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const lecturerLinks = [
  { to: '/lecturer', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/lecturer/courses', icon: BookOpen, label: 'Courses' },
  { to: '/lecturer/courses/create', icon: PlusCircle, label: 'Create Course' },
  { to: '/lecturer/sessions', icon: Calendar, label: 'Class Sessions' },
  { to: '/lecturer/sessions/start', icon: Play, label: 'Start Session' },
  { to: '/lecturer/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/lecturer/fraud', icon: ShieldAlert, label: 'Fraud Detection' },
];

const studentLinks = [
  { to: '/student', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/student/scan', icon: ScanLine, label: 'Scan QR' },
  { to: '/student/history', icon: History, label: 'Attendance History' },
  { to: '/student/courses', icon: BookOpen, label: 'My Courses' },
];

export default function Sidebar() {
  const { user, logout, isLecturer } = useAuth();
  const links = isLecturer() ? lecturerLinks : studentLinks;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200/80 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
       
        <div>
          <h1 className="text-base font-bold text-slate-900">SmartAttend</h1>
          <p className="text-xs text-slate-500">Pro</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {links.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-50 text-brand-700 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-4">
        <div className="mb-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
          <p className="truncate text-xs capitalize text-slate-500">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

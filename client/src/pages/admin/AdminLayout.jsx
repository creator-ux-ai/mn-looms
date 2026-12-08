import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-loom-copper text-white shadow-sm'
        : 'text-slate-300 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Sidebar */}
      <aside className="flex flex-col justify-between bg-loom-navy p-5 text-white lg:w-64 lg:shrink-0">
        <div>
          <div className="border-b border-white/15 pb-4">
            <p className="font-serif text-2xl font-bold text-white">MN Looms</p>
            <p className="text-xs text-loom-gold">Admin Control Panel</p>
          </div>

          <nav className="mt-6 flex flex-wrap gap-2 lg:flex-col">
            <NavLink to="/admin" end className={navClass}>
              <LayoutDashboard className="h-4 w-4" />
              Overview
            </NavLink>
            <NavLink to="/admin/products" className={navClass}>
              <Package className="h-4 w-4" />
              Products
            </NavLink>
            <NavLink to="/admin/categories" className={navClass}>
              <FolderTree className="h-4 w-4" />
              Categories
            </NavLink>
            <NavLink to="/admin/orders" className={navClass}>
              <ClipboardList className="h-4 w-4" />
              Orders & PhonePe
            </NavLink>
            <NavLink to="/admin/enquiries" className={navClass}>
              <MessageSquare className="h-4 w-4" />
              Enquiries
            </NavLink>
          </nav>
        </div>

        <div className="mt-6 space-y-2 border-t border-white/15 pt-4">
          {admin && (
            <div className="px-2 pb-2">
              <p className="text-xs font-semibold text-white">{admin.name}</p>
              <p className="truncate text-[11px] text-slate-400">{admin.email}</p>
            </div>
          )}
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
            View Customer Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}

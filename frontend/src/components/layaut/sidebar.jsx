import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../lib/auth.jsx';
import { navItems, logo } from './nav-items.jsx';

export default function Sidebar({ current, onNavigate, mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();

  const handleNav = (key) => {
    onNavigate(key);
    setMobileOpen?.(false);
  };

  const Logo = logo.icon;

  const content = (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-100">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
          <Logo className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-gray-900 leading-tight">{logo.title}</h1>
          <p className="text-xs text-gray-400">{logo.subtitle}</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = current === item.key;
          return (
            <button
              key={item.key}
              onClick={() => handleNav(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon
                style={{ width: 18, height: 18 }}
                className={active ? 'text-blue-600' : 'text-gray-400'}
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-600">
            {user?.nombre?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.nombre || 'Administrador'}</p>
            <p className="text-xs text-gray-400 truncate">{user?.username || 'administrador'}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-4 h-4 text-gray-400" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden md:flex md:flex-shrink-0">{content}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full animate-slide-in">{content}</div>
        </div>
      )}
    </>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Sprout, LogOut, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = ({ title, sidebarItems, activeTab, onTabChange, children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const renderNavContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-emerald-800 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-white">
          <div className="w-8 h-8 rounded-lg bg-[#22C55E] flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg">AgriTech</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-emerald-200"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-4 border-b border-emerald-800/70">
        <p className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
          {user?.role?.replace('_', ' ')}
        </p>
        <p className="text-sm font-bold text-white truncate mt-0.5">{user?.fullName}</p>
        <p className="text-xs text-emerald-200 truncate">
          {user?.district}, {user?.state}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          if (item.to) {
            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-emerald-100 hover:bg-emerald-800/70 hover:text-white transition"
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span>{item.label}</span>
              </Link>
            );
          }
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-[#22C55E] text-white shadow-sm'
                  : 'text-emerald-100 hover:bg-emerald-800/70 hover:text-white'
              }`}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-emerald-800 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-emerald-100 hover:bg-emerald-800"
        >
          <Home className="w-4 h-4" />
          <span>Public Home</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-red-200 hover:bg-red-900/40"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAF5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 bg-[#166534] shrink-0 sticky top-0 h-screen">
        {renderNavContent()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-[#166534] h-full shadow-2xl">{renderNavContent()}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-emerald-100 px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#166534] hover:bg-emerald-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">{title}</h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <Link to="/marketplace" className="hidden sm:inline font-medium text-[#166534] hover:underline">
              Marketplace
            </Link>
            <Link to="/messages" className="hidden sm:inline font-medium text-[#166534] hover:underline">
              Messages
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  ShoppingCart,
  Bell,
  Menu,
  X,
  Globe,
  User,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

export const getDashboardRoute = (role) => {
  if (role === 'farmer') return '/dashboard/farmer';
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'landowner') return '/dashboard/landowner';
  return '/dashboard/buyer';
};

const Navbar = () => {
  const { user, logout, unreadCount, notifications, markNotificationRead, markAllNotificationsRead } =
    useAuth();
  const { itemCount } = useCart();
  const { language, changeLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-emerald-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#166534] to-[#22C55E] flex items-center justify-center text-white shadow-sm">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-[#166534] tracking-tight">
                {t.brand}
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-emerald-700 -mt-1">
                Smart Agriculture
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-700">
            <Link to="/" className="hover:text-[#166534] transition-colors">
              {t.nav.home}
            </Link>
            <Link to="/marketplace" className="hover:text-[#166534] transition-colors">
              {t.nav.marketplace}
            </Link>
            <Link to="/market-prices" className="hover:text-[#166534] transition-colors">
              {t.nav.marketPrices}
            </Link>

            {/* AI Assistant Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setAiMenuOpen(true)}
              onMouseLeave={() => setAiMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setAiMenuOpen((o) => !o)}
                className="flex items-center gap-1 hover:text-[#166534] py-2"
              >
                <span>{t.nav.aiAssistant}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {aiMenuOpen && (
                <div className="absolute left-0 top-full w-64 bg-white rounded-xl shadow-lg border border-emerald-100 py-2 z-50">
                  <Link
                    to="/ai/crop-disease"
                    onClick={() => setAiMenuOpen(false)}
                    className="block px-4 py-2.5 hover:bg-emerald-50 text-slate-700 hover:text-[#166534]"
                  >
                    {t.nav.cropDisease}
                  </Link>
                  <Link
                    to="/ai/animal-health"
                    onClick={() => setAiMenuOpen(false)}
                    className="block px-4 py-2.5 hover:bg-emerald-50 text-slate-700 hover:text-[#166534]"
                  >
                    {t.nav.animalHealth}
                  </Link>
                  <Link
                    to="/ai/crop-recommendations"
                    onClick={() => setAiMenuOpen(false)}
                    className="block px-4 py-2.5 hover:bg-emerald-50 text-slate-700 hover:text-[#166534]"
                  >
                    {t.nav.cropRec}
                  </Link>
                  <Link
                    to="/risk-prediction"
                    onClick={() => setAiMenuOpen(false)}
                    className="block px-4 py-2.5 hover:bg-emerald-50 text-slate-700 hover:text-[#166534]"
                  >
                    {t.nav.riskPrediction}
                  </Link>
                </div>
              )}
            </div>

            <Link to="/weather" className="hover:text-[#166534] transition-colors">
              {t.nav.weather}
            </Link>
            <Link to="/land-leasing" className="hover:text-[#166534] transition-colors">
              {t.nav.landLeasing}
            </Link>
            <a href="/#about" className="hover:text-[#166534] transition-colors">
              {t.nav.about}
            </a>
            <a href="/#contact" className="hover:text-[#166534] transition-colors">
              {t.nav.contact}
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            {/* Language Switcher */}
            <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1">
              <Globe className="w-3.5 h-3.5 text-[#166534]" />
              <select
                aria-label="Language"
                value={language}
                onChange={(e) => changeLanguage(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[#166534] focus:outline-none cursor-pointer"
              >
                <option value="en">EN</option>
                <option value="te">తెలుగు</option>
                <option value="hi">हिंदी</option>
              </select>
            </div>

            {user ? (
              <>
                <Link
                  to="/cart"
                  className="relative p-2 rounded-lg hover:bg-emerald-50 text-slate-700"
                  title="Shopping Cart"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-[#22C55E] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/messages"
                  className="hidden sm:flex p-2 rounded-lg hover:bg-emerald-50 text-slate-700"
                  title="Messages"
                >
                  <MessageSquare className="w-5 h-5" />
                </Link>

                {/* Notifications */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((o) => !o)}
                    className="relative p-2 rounded-lg hover:bg-emerald-50 text-slate-700"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-emerald-100 z-50 overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 bg-emerald-50 border-b border-emerald-100">
                        <span className="font-semibold text-sm text-[#166534]">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="text-xs text-[#166534] underline"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <p className="p-4 text-xs text-slate-500 text-center">No notifications yet</p>
                        ) : (
                          notifications.slice(0, 8).map((n) => (
                            <button
                              key={n._id}
                              type="button"
                              onClick={() => {
                                if (!n.isRead) markNotificationRead(n._id);
                                setNotifOpen(false);
                                if (n.link) navigate(n.link);
                              }}
                              className={`w-full text-left px-4 py-3 hover:bg-emerald-50/60 transition ${
                                !n.isRead ? 'bg-emerald-50/40' : ''
                              }`}
                            >
                              <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                              <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  to={getDashboardRoute(user.role)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532d] transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{t.nav.dashboard}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-[#166534] hover:bg-emerald-50 transition"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-[#166534] text-white hover:bg-[#14532d] shadow-xs transition"
                >
                  {t.nav.register}
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-emerald-50"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-emerald-100 px-4 py-4 space-y-2 text-sm font-medium">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 text-slate-700">
            {t.nav.home}
          </Link>
          <Link
            to="/marketplace"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-slate-700"
          >
            {t.nav.marketplace}
          </Link>
          <Link
            to="/market-prices"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-slate-700"
          >
            {t.nav.marketPrices}
          </Link>
          <Link
            to="/ai/crop-disease"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-slate-700"
          >
            {t.nav.cropDisease}
          </Link>
          <Link
            to="/ai/animal-health"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-slate-700"
          >
            {t.nav.animalHealth}
          </Link>
          <Link
            to="/ai/crop-recommendations"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-slate-700"
          >
            {t.nav.cropRec}
          </Link>
          <Link
            to="/weather"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-slate-700"
          >
            {t.nav.weather}
          </Link>
          <Link
            to="/land-leasing"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-slate-700"
          >
            {t.nav.landLeasing}
          </Link>
          <Link
            to="/risk-prediction"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-slate-700"
          >
            {t.nav.riskPrediction}
          </Link>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={getDashboardRoute(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#166534] text-white"
                >
                  <User className="w-4 h-4" />
                  <span>{t.nav.dashboard}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="py-2 rounded-lg border border-slate-200 text-slate-700"
                >
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center rounded-lg border border-[#166534] text-[#166534]"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center rounded-lg bg-[#166534] text-white"
                >
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

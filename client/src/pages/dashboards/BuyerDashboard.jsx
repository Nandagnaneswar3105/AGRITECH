import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  CreditCard,
  User,
  Settings,
  MessageSquare,
  MessageSquareWarning,
  Store,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import ProfileSettingsTab from './ProfileSettingsTab';

const BuyerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [oRes, wRes, pRes] = await Promise.allSettled([
        api.get('/orders/my-orders'),
        api.get('/users/wishlist'),
        api.get('/payments/my-payments'),
      ]);
      if (oRes.status === 'fulfilled') setOrders(oRes.value.data.orders || []);
      if (wRes.status === 'fulfilled') setWishlist(wRes.value.data.wishlist || []);
      if (pRes.status === 'fulfilled') setPayments(pRes.value.data.payments || []);
    };
    load();
  }, []);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Browse Marketplace', icon: Store, to: '/marketplace' },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag },
    { id: 'wishlist', label: 'Saved Wishlist', icon: Heart },
    { id: 'payments', label: 'Payment History', icon: CreditCard },
    { id: 'messages', label: 'Messages', icon: MessageSquare, to: '/messages' },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning, to: '/complaints' },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const totalSpent = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((s, o) => s + (o.finalAmount || 0), 0);

  return (
    <DashboardLayout
      title={`${user?.role?.replace('_', ' ').toUpperCase()} Dashboard`}
      sidebarItems={sidebarItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-[#166534] to-[#15803d] text-white rounded-3xl p-6">
            <h2 className="text-2xl font-extrabold">Welcome, {user?.fullName}!</h2>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1">
              {user?.businessDetails?.shopName
                ? `${user.businessDetails.shopName} (${user.businessDetails.businessCategory})`
                : 'Verified AgriTech Buyer Account'}{' '}
              • {user?.district}, {user?.state}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <span className="text-xs text-slate-500">Total Orders</span>
              <p className="text-2xl font-extrabold text-[#166534] mt-1">{orders.length}</p>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <span className="text-xs text-slate-500">Wishlist Items</span>
              <p className="text-2xl font-extrabold text-[#166534] mt-1">{wishlist.length}</p>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <span className="text-xs text-slate-500">Total Order Value</span>
              <p className="text-2xl font-extrabold text-[#166534] mt-1">
                ₹{totalSpent.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-extrabold text-slate-900">Order History</h2>
            <Link to="/orders" className="text-xs font-bold text-[#166534] underline">
              Open Full Order Tracker
            </Link>
          </div>
          {orders.map((o) => (
            <div key={o._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100 flex justify-between">
              <div>
                <p className="font-bold text-sm text-[#166534]">{o.orderNumber}</p>
                <p className="text-xs text-slate-500">
                  {o.orderStatus} • Payment: {o.paymentStatus}
                </p>
              </div>
              <span className="font-extrabold text-slate-900">₹{o.finalAmount}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'wishlist' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Saved Wishlist</h2>
          {wishlist.length === 0 ? (
            <p className="text-sm text-slate-500">No items in your wishlist yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {wishlist.map((w) => (
                <Link
                  key={w._id}
                  to={`/marketplace/${w._id}`}
                  className="p-4 rounded-2xl border border-emerald-100 hover:bg-emerald-50/40 flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-slate-900">{w.name}</p>
                    <p className="text-xs text-slate-500">{w.categoryName}</p>
                  </div>
                  <span className="font-extrabold text-[#166534]">₹{w.pricePerKg}/{w.unit}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Payment Transactions</h2>
          {payments.length === 0 ? (
            <p className="text-sm text-slate-500">No payment records found.</p>
          ) : (
            <div className="space-y-3">
              {payments.map((p) => (
                <div key={p._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100 flex justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">
                      Order {p.order?.orderNumber || p.razorpayOrderId}
                    </p>
                    <p className="text-slate-500">
                      {p.method} ({p.mode}) • {new Date(p.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-[#166534]">₹{p.amount}</p>
                    <span className="font-bold">{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && <ProfileSettingsTab mode="profile" />}
      {activeTab === 'settings' && <ProfileSettingsTab mode="settings" />}
    </DashboardLayout>
  );
};

export default BuyerDashboard;

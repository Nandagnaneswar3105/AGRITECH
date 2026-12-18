import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Tractor,
  ShoppingBag,
  Store,
  Package,
  Tags,
  ClipboardList,
  CreditCard,
  Map,
  FileText,
  MessageSquareWarning,
  TrendingUp,
  Megaphone,
  BarChart3,
  Settings,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import ProfileSettingsTab from './ProfileSettingsTab';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [analytics, setAnalytics] = useState({ roleCounts: [], orderStatusCounts: [] });
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [lands, setLands] = useState([]);
  const [leaseRequests, setLeaseRequests] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);

  const [newCat, setNewCat] = useState({ name: '', description: '' });
  const [annForm, setAnnForm] = useState({
    title: '',
    content: '',
    category: 'MSP Update',
    priority: 'Important',
    targetStates: 'All States',
  });
  const [priceForm, setPriceForm] = useState({
    cropName: '',
    state: 'Telangana',
    district: '',
    marketName: '',
    minPrice: '',
    maxPrice: '',
    modalPrice: '',
  });
  const [complaintReply, setComplaintReply] = useState({});

  const loadAll = async () => {
    const [
      sRes,
      uRes,
      pRes,
      cRes,
      oRes,
      payRes,
      lRes,
      compRes,
      annRes,
      mpRes,
    ] = await Promise.allSettled([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/products'),
      api.get('/products/categories'),
      api.get('/admin/orders'),
      api.get('/admin/payments'),
      api.get('/admin/lands'),
      api.get('/admin/complaints'),
      api.get('/market/announcements'),
      api.get('/market/prices?limit=30'),
    ]);

    if (sRes.status === 'fulfilled') {
      setStats(sRes.value.data.stats || {});
      setAnalytics(sRes.value.data.analytics || { roleCounts: [], orderStatusCounts: [] });
    }
    if (uRes.status === 'fulfilled') setUsers(uRes.value.data.users || []);
    if (pRes.status === 'fulfilled') setProducts(pRes.value.data.products || []);
    if (cRes.status === 'fulfilled') setCategories(cRes.value.data.categories || []);
    if (oRes.status === 'fulfilled') setOrders(oRes.value.data.orders || []);
    if (payRes.status === 'fulfilled') setPayments(payRes.value.data.payments || []);
    if (lRes.status === 'fulfilled') {
      setLands(lRes.value.data.lands || []);
      setLeaseRequests(lRes.value.data.leaseRequests || []);
    }
    if (compRes.status === 'fulfilled') setComplaints(compRes.value.data.complaints || []);
    if (annRes.status === 'fulfilled') setAnnouncements(annRes.value.data.announcements || []);
    if (mpRes.status === 'fulfilled') setMarketPrices(mpRes.value.data.prices || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users-all', label: 'Manage Users', icon: Users },
    { id: 'users-farmers', label: 'Manage Farmers', icon: Tractor },
    { id: 'users-customers', label: 'Manage Customers', icon: ShoppingBag },
    { id: 'users-businesses', label: 'Manage Businesses', icon: Store },
    { id: 'products', label: 'Manage Products', icon: Package },
    { id: 'categories', label: 'Manage Product Categories', icon: Tags },
    { id: 'orders', label: 'Manage Orders', icon: ClipboardList },
    { id: 'payments', label: 'Manage Payments', icon: CreditCard },
    { id: 'lands', label: 'Manage Land Listings', icon: Map },
    { id: 'leases', label: 'Manage Lease Requests', icon: FileText },
    { id: 'complaints', label: 'Manage Complaints', icon: MessageSquareWarning },
    { id: 'market-info', label: 'Market Information', icon: TrendingUp },
    { id: 'announcements', label: 'Agricultural Announcements', icon: Megaphone },
    { id: 'analytics', label: 'Reports and Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleToggleUser = async (id) => {
    await api.put(`/admin/users/${id}/toggle-active`);
    toast.success('User status updated');
    loadAll();
  };

  const handleToggleProduct = async (id) => {
    await api.put(`/admin/products/${id}/toggle-remove`);
    toast.success('Product visibility updated');
    loadAll();
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    await api.post('/admin/categories', newCat);
    toast.success('Category added');
    setNewCat({ name: '', description: '' });
    loadAll();
  };

  const handleComplaintUpdate = async (id, status) => {
    await api.put(`/admin/complaints/${id}`, {
      status,
      adminResponse: complaintReply[id] || `Status updated to ${status}`,
    });
    toast.success('Complaint updated');
    loadAll();
  };

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    await api.post('/admin/announcements', annForm);
    toast.success('Announcement published!');
    setAnnForm({
      title: '',
      content: '',
      category: 'MSP Update',
      priority: 'Important',
      targetStates: 'All States',
    });
    loadAll();
  };

  const handleAddMarketPrice = async (e) => {
    e.preventDefault();
    const minP = Number(priceForm.minPrice);
    const maxP = Number(priceForm.maxPrice);
    const modalP = Number(priceForm.modalPrice);
    await api.post('/admin/market-prices', {
      ...priceForm,
      minPrice: minP,
      maxPrice: maxP,
      modalPrice: modalP,
      averagePrice: Math.round((minP + maxP + modalP) / 3),
      previousPrice: modalP,
      historicalTrend: [{ date: 'Today', modalPrice: modalP }],
    });
    toast.success('Market price entry added');
    setPriceForm({
      cropName: '',
      state: 'Telangana',
      district: '',
      marketName: '',
      minPrice: '',
      maxPrice: '',
      modalPrice: '',
    });
    loadAll();
  };

  const filteredUsers = users.filter((u) => {
    if (activeTab === 'users-farmers') return u.role === 'farmer';
    if (activeTab === 'users-customers') return u.role === 'customer';
    if (activeTab === 'users-businesses')
      return ['agricultural_shop', 'juice_business', 'goshala'].includes(u.role);
    return true;
  });

  return (
    <DashboardLayout
      title="Administrator Control Center"
      sidebarItems={sidebarItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Registered Users', val: stats.totalUsers ?? 0 },
              { label: 'Total Farmers', val: stats.totalFarmers ?? 0 },
              { label: 'Total Customers', val: stats.totalCustomers ?? 0 },
              { label: 'Total Agri Shops', val: stats.totalAgriShops ?? 0 },
              { label: 'Total Products', val: stats.totalProducts ?? 0 },
              { label: 'Total Orders', val: stats.totalOrders ?? 0 },
              { label: 'Total Sales', val: `₹${(stats.totalSales ?? 0).toLocaleString('en-IN')}` },
              { label: 'Land Listings', val: stats.totalLandListings ?? 0 },
              { label: 'Pending Lease Requests', val: stats.pendingLeaseRequests ?? 0 },
              { label: 'Pending Complaints', val: stats.pendingComplaints ?? 0 },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-xs">
                <span className="text-xs text-slate-500">{s.label}</span>
                <p className="text-xl font-extrabold text-[#166534] mt-1">{s.val}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <h3 className="font-bold text-slate-900 mb-3">Platform Users by Role</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.roleCounts}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#166534" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <h3 className="font-bold text-slate-900 mb-3">Orders by Status</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.orderStatusCounts}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#22C55E" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {['users-all', 'users-farmers', 'users-customers', 'users-businesses'].includes(activeTab) && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 overflow-x-auto">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">User Account Directory</h2>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-emerald-50 text-[#166534]">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Location</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td className="p-3 font-bold">{u.fullName}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3 uppercase text-xs">{u.role.replace('_', ' ')}</td>
                  <td className="p-3">
                    {u.district}, {u.state}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => handleToggleUser(u._id)}
                      className="px-3 py-1 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900">All Marketplace Products</h2>
          {products.map((p) => (
            <div
              key={p._id}
              className="p-4 rounded-2xl border border-emerald-100 flex items-center justify-between gap-4 text-sm"
            >
              <div>
                <p className="font-bold text-slate-900">{p.name}</p>
                <p className="text-xs text-slate-500">
                  Farmer: {p.farmer?.fullName} • ₹{p.pricePerKg}/{p.unit} • Stock:{' '}
                  {p.availableQuantity}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleProduct(p._id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  p.isRemovedByAdmin
                    ? 'bg-emerald-100 text-[#166534]'
                    : 'bg-red-50 text-red-600'
                }`}
              >
                {p.isRemovedByAdmin ? 'Restore Listing' : 'Remove Listing'}
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">Manage Product Categories</h2>
          <form onSubmit={handleAddCategory} className="flex flex-wrap gap-3">
            <input
              required
              value={newCat.name}
              onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
              placeholder="Category Name"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              value={newCat.description}
              onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
              placeholder="Description"
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#166534] text-white text-xs font-bold">
              Add Category
            </button>
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map((c) => (
              <div key={c._id} className="p-3 rounded-xl bg-[#F8FAF5] border border-emerald-100">
                <p className="font-bold text-sm text-[#166534]">{c.name}</p>
                <p className="text-xs text-slate-500">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900">Platform Orders Monitor</h2>
          {orders.map((o) => (
            <div key={o._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100 flex justify-between text-xs sm:text-sm">
              <div>
                <p className="font-bold text-[#166534]">{o.orderNumber}</p>
                <p className="text-xs text-slate-500">
                  Buyer: {o.buyer?.fullName} • {o.orderStatus} • Payment: {o.paymentStatus}
                </p>
              </div>
              <span className="font-extrabold">₹{o.finalAmount}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900">Payment Transactions Monitor</h2>
          {payments.map((p) => (
            <div key={p._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100 flex justify-between text-xs sm:text-sm">
              <div>
                <p className="font-bold">{p.razorpayOrderId}</p>
                <p className="text-xs text-slate-500">
                  User: {p.user?.fullName} • {p.method} ({p.mode})
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-[#166534]">₹{p.amount}</p>
                <span className="text-xs font-bold">{p.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {(activeTab === 'lands' || activeTab === 'leases') && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            {activeTab === 'lands' ? 'Agricultural Land Listings' : 'Lease Requests'}
          </h2>
          {activeTab === 'lands'
            ? lands.map((l) => (
                <div key={l._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100">
                  <p className="font-bold text-slate-900">{l.title}</p>
                  <p className="text-xs text-slate-600">
                    Owner: {l.landowner?.fullName} • {l.totalAcreage} Acres • {l.district},{' '}
                    {l.state} • Status: {l.status}
                  </p>
                </div>
              ))
            : leaseRequests.map((r) => (
                <div key={r._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100">
                  <p className="font-bold text-slate-900">{r.landListing?.title}</p>
                  <p className="text-xs text-slate-600">
                    Farmer: {r.farmer?.fullName} → Landowner: {r.landowner?.fullName} • Status:{' '}
                    <strong>{r.status}</strong>
                  </p>
                </div>
              ))}
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Manage Complaints</h2>
          {complaints.map((c) => (
            <div key={c._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100 space-y-2">
              <div className="flex justify-between">
                <p className="font-bold text-sm">
                  {c.category} — {c.user?.fullName} ({c.user?.email})
                </p>
                <span className="text-xs font-bold text-[#166534]">{c.status}</span>
              </div>
              <p className="text-xs text-slate-700">{c.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                <input
                  value={complaintReply[c._id] || ''}
                  onChange={(e) =>
                    setComplaintReply({ ...complaintReply, [c._id]: e.target.value })
                  }
                  placeholder="Write admin response..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-white"
                />
                {['Under Review', 'Resolved', 'Rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleComplaintUpdate(c._id, st)}
                    className="px-3 py-1.5 rounded-xl bg-[#166534] text-white text-xs font-bold"
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'market-info' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Manage Market Price Information
          </h2>
          <form onSubmit={handleAddMarketPrice} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              required
              value={priceForm.cropName}
              onChange={(e) => setPriceForm({ ...priceForm, cropName: e.target.value })}
              placeholder="Crop Name *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              value={priceForm.state}
              onChange={(e) => setPriceForm({ ...priceForm, state: e.target.value })}
              placeholder="State *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              value={priceForm.district}
              onChange={(e) => setPriceForm({ ...priceForm, district: e.target.value })}
              placeholder="District *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              value={priceForm.marketName}
              onChange={(e) => setPriceForm({ ...priceForm, marketName: e.target.value })}
              placeholder="Mandi / Market *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              value={priceForm.minPrice}
              onChange={(e) => setPriceForm({ ...priceForm, minPrice: e.target.value })}
              placeholder="Min ₹ *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              value={priceForm.maxPrice}
              onChange={(e) => setPriceForm({ ...priceForm, maxPrice: e.target.value })}
              placeholder="Max ₹ *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              value={priceForm.modalPrice}
              onChange={(e) => setPriceForm({ ...priceForm, modalPrice: e.target.value })}
              placeholder="Modal ₹ *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-xl bg-[#166534] text-white font-bold text-xs">
              + Add Price Record
            </button>
          </form>
          <div className="space-y-2 text-xs">
            {marketPrices.map((mp) => (
              <div key={mp._id} className="p-3 rounded-xl bg-[#F8FAF5] flex justify-between">
                <span>
                  <strong>{mp.cropName}</strong> — {mp.marketName}, {mp.state}
                </span>
                <span className="font-bold text-[#166534]">Modal ₹{mp.modalPrice}/qtl</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'announcements' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Publish Agricultural Announcements
          </h2>
          <form onSubmit={handlePublishAnnouncement} className="space-y-3 max-w-2xl">
            <input
              required
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              placeholder="Announcement Title *"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={annForm.category}
                onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="MSP Update">MSP Update</option>
                <option value="Weather Advisory">Weather Advisory</option>
                <option value="Subsidy & Scheme">Subsidy & Scheme</option>
                <option value="Market Alert">Market Alert</option>
                <option value="Pest Alert">Pest Alert</option>
              </select>
              <select
                value={annForm.priority}
                onChange={(e) => setAnnForm({ ...annForm, priority: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={annForm.content}
              onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
              placeholder="Official announcement details..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#166534] text-white text-xs font-bold">
              Publish Announcement
            </button>
          </form>

          <div className="space-y-2 pt-3 border-t border-slate-100">
            {announcements.map((a) => (
              <div key={a._id} className="p-3 rounded-xl bg-[#F8FAF5] text-xs">
                <p className="font-bold text-[#166534]">
                  [{a.category}] {a.title}
                </p>
                <p className="text-slate-600 mt-0.5">{a.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Reports & Platform Analytics</h2>
          <p className="text-sm text-slate-600">
            Total Gross Merchandise Value (GMV):{' '}
            <strong className="text-[#166534]">
              ₹{(stats.totalSales ?? 0).toLocaleString('en-IN')}
            </strong>{' '}
            across <strong>{stats.totalOrders ?? 0}</strong> orders.
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.orderStatusCounts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" fill="#166534" name="Order Value (₹)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'settings' && <ProfileSettingsTab mode="settings" />}
    </DashboardLayout>
  );
};

export default AdminDashboard;

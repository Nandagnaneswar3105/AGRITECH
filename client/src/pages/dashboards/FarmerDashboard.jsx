import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  User,
  PlusCircle,
  Package,
  ShoppingBag,
  Tag,
  TrendingUp,
  BrainCircuit,
  HeartPulse,
  Sprout,
  CloudSun,
  Map,
  FileText,
  MessageSquare,
  MessageSquareWarning,
  Settings,
  Trash2,
  Edit3,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import ProfileSettingsTab from './ProfileSettingsTab';

const CATEGORIES = [
  'Fruits',
  'Vegetables',
  'Grains',
  'Pulses',
  'Millets',
  'Spices',
  'Dairy Products',
  'Flowers',
  'Seeds',
  'Organic Products',
  'Other Agricultural Products',
];

const ORDER_STATUSES = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const FarmerDashboard = () => {
  const { user, farmerProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const [stats, setStats] = useState({});
  const [myProducts, setMyProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [leaseRequests, setLeaseRequests] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [weather, setWeather] = useState(null);
  const [enquiriesCount, setEnquiriesCount] = useState(0);

  const [editingId, setEditingId] = useState(null);
  const [prodImages, setProdImages] = useState([]);
  const [prodForm, setProdForm] = useState({
    name: '',
    categoryName: 'Vegetables',
    description: '',
    pricePerKg: '',
    availableQuantity: '',
    unit: 'kg',
    quality: 'Grade A',
    isOrganic: true,
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    imageUrl: '',
    isDeal: false,
    dealType: 'Daily Deal',
    discountedPrice: '',
    dealQuantity: '',
    dealExpiryDate: '',
  });

  const loadDashboardData = async () => {
    try {
      const [statsRes, prodRes, ordRes, leaseRes, priceRes, weatherRes, convRes] =
        await Promise.allSettled([
          api.get('/orders/farmer-stats'),
          api.get('/products/my-products'),
          api.get('/orders/farmer-orders'),
          api.get('/lands/lease-requests/mine'),
          api.get('/market/prices?limit=4'),
          api.get(`/weather?state=${user?.state || 'Telangana'}&district=${user?.district || 'Hyderabad'}`),
          api.get('/messages/conversations'),
        ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.stats || {});
      if (prodRes.status === 'fulfilled') setMyProducts(prodRes.value.data.products || []);
      if (ordRes.status === 'fulfilled') setOrders(ordRes.value.data.orders || []);
      if (leaseRes.status === 'fulfilled') setLeaseRequests(leaseRes.value.data.requests || []);
      if (priceRes.status === 'fulfilled') setMarketPrices(priceRes.value.data.prices || []);
      if (weatherRes.status === 'fulfilled') setWeather(weatherRes.value.data.weather || null);
      if (convRes.status === 'fulfilled')
        setEnquiriesCount((convRes.value.data.conversations || []).length);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'add-product', label: 'Add Agricultural Products', icon: PlusCircle },
    { id: 'manage-products', label: 'Manage Products', icon: Package },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag },
    { id: 'deals', label: 'Product Deals', icon: Tag },
    { id: 'market-prices', label: 'Market Prices', icon: TrendingUp, to: '/market-prices' },
    { id: 'crop-disease', label: 'Crop Disease Detection', icon: BrainCircuit, to: '/ai/crop-disease' },
    { id: 'animal-health', label: 'Animal Health Assistant', icon: HeartPulse, to: '/ai/animal-health' },
    { id: 'crop-rec', label: 'Seasonal Crop Recommendations', icon: Sprout, to: '/ai/crop-recommendations' },
    { id: 'weather', label: 'Weather Forecast', icon: CloudSun, to: '/weather' },
    { id: 'land', label: 'Agricultural Land', icon: Map, to: '/land-leasing' },
    { id: 'lease-requests', label: 'My Lease Requests', icon: FileText },
    { id: 'messages', label: 'Customer Messages', icon: MessageSquare, to: '/messages' },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning, to: '/complaints' },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(prodForm).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) fd.append(k, v);
      });
      for (const file of prodImages) {
        fd.append('images', file);
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, fd);
        toast.success('Product updated!');
      } else {
        await api.post('/products', fd);
        toast.success('Product added to marketplace!');
      }

      setEditingId(null);
      setProdImages([]);
      setProdForm({
        name: '',
        categoryName: 'Vegetables',
        description: '',
        pricePerKg: '',
        availableQuantity: '',
        unit: 'kg',
        quality: 'Grade A',
        isOrganic: true,
        village: user?.village || '',
        district: user?.district || '',
        state: user?.state || '',
        imageUrl: '',
        isDeal: false,
        dealType: 'Daily Deal',
        discountedPrice: '',
        dealQuantity: '',
        dealExpiryDate: '',
      });
      setActiveTab('manage-products');
      loadDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleEditProduct = (p) => {
    setEditingId(p._id);
    setProdForm({
      name: p.name,
      categoryName: p.categoryName,
      description: p.description,
      pricePerKg: p.deal?.originalPrice || p.pricePerKg,
      availableQuantity: p.availableQuantity,
      unit: p.unit,
      quality: p.quality,
      isOrganic: p.isOrganic,
      village: p.village || '',
      district: p.district || '',
      state: p.state || '',
      imageUrl: p.images?.[0] || '',
      isDeal: p.deal?.isActive || false,
      dealType: p.deal?.dealType || 'Daily Deal',
      discountedPrice: p.deal?.discountedPrice || '',
      dealQuantity: p.deal?.dealQuantity || '',
      dealExpiryDate: p.deal?.expiryDate ? p.deal.expiryDate.slice(0, 10) : '',
    });
    setActiveTab('add-product');
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product listing?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      loadDashboardData();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleOrderStatus = async (orderId, orderStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus });
      toast.success(`Order updated to ${orderStatus}`);
      loadDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update order');
    }
  };

  return (
    <DashboardLayout
      title="Farmer Dashboard"
      sidebarItems={sidebarItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-[#166534] to-[#15803d] text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold">
                Welcome back, {user?.fullName}!
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                {farmerProfile?.farmName || 'AgriTech Registered Farm'} •{' '}
                {farmerProfile?.farmingType} ({farmerProfile?.landArea || 1} Acres) •{' '}
                {user?.district}, {user?.state}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('add-product')}
              className="px-4 py-2.5 rounded-xl bg-[#22C55E] text-[#052e16] font-bold text-xs"
            >
              + List New Produce
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Listed Products', val: stats.totalProducts ?? 0 },
              { label: 'Available Stock', val: `${stats.availableStock ?? 0} units` },
              { label: 'Total Orders Received', val: stats.totalOrders ?? 0 },
              { label: 'Pending Orders', val: stats.pendingOrders ?? 0 },
              { label: 'Completed Orders', val: stats.completedOrders ?? 0 },
              { label: 'Total Sales', val: `₹${(stats.totalSales ?? 0).toLocaleString('en-IN')}` },
              { label: 'Customer Enquiries', val: enquiriesCount },
              {
                label: 'Current Weather',
                val: weather ? `${weather.current?.temperature}°C (${weather.current?.condition})` : '—',
              },
            ].map((card, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-xs">
                <span className="text-xs text-slate-500">{card.label}</span>
                <p className="text-xl font-extrabold text-[#166534] mt-1">{card.val}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <h3 className="font-bold text-slate-900 mb-3">Latest Mandi Price Updates</h3>
              <div className="space-y-2 text-xs">
                {marketPrices.map((mp) => (
                  <div
                    key={mp._id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAF5]"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{mp.cropName}</span>
                      <span className="text-slate-500 block">{mp.marketName}</span>
                    </div>
                    <span className="font-extrabold text-[#166534]">₹{mp.modalPrice}/qtl</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 p-5 space-y-3">
              <h3 className="font-bold text-slate-900">AI & Weather Advisory</h3>
              {weather?.agriculturalRecommendations?.slice(0, 3).map((rec, i) => (
                <p key={i} className="text-xs text-slate-700 bg-emerald-50 p-3 rounded-xl">
                  • {rec}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && <ProfileSettingsTab mode="profile" />}
      {activeTab === 'settings' && <ProfileSettingsTab mode="settings" />}

      {activeTab === 'add-product' && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4 max-w-3xl"
        >
          <h2 className="text-lg font-extrabold text-slate-900">
            {editingId ? 'Edit Agricultural Product' : 'Add Agricultural Product'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              value={prodForm.name}
              onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
              placeholder="Product Name *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <select
              value={prodForm.categoryName}
              onChange={(e) => setProdForm({ ...prodForm, categoryName: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min="1"
              value={prodForm.pricePerKg}
              onChange={(e) => setProdForm({ ...prodForm, pricePerKg: e.target.value })}
              placeholder="Price per Unit (₹) *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                required
                min="0"
                value={prodForm.availableQuantity}
                onChange={(e) => setProdForm({ ...prodForm, availableQuantity: e.target.value })}
                placeholder="Available Quantity *"
                className="w-2/3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <select
                value={prodForm.unit}
                onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
                className="w-1/3 rounded-xl border border-slate-200 px-2 py-2.5 text-sm"
              >
                <option value="kg">kg</option>
                <option value="quintal">quintal</option>
                <option value="litre">litre</option>
                <option value="dozen">dozen</option>
                <option value="bag">bag</option>
              </select>
            </div>
            <select
              value={prodForm.quality}
              onChange={(e) => setProdForm({ ...prodForm, quality: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            >
              <option value="Grade A">Grade A</option>
              <option value="Export Quality">Export Quality</option>
              <option value="Grade B">Grade B</option>
              <option value="Standard">Standard</option>
            </select>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 px-2">
              <input
                type="checkbox"
                checked={prodForm.isOrganic}
                onChange={(e) => setProdForm({ ...prodForm, isOrganic: e.target.checked })}
              />
              Organic Produce
            </label>
            <input
              value={prodForm.village}
              onChange={(e) => setProdForm({ ...prodForm, village: e.target.value })}
              placeholder="Village"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={prodForm.district}
              onChange={(e) => setProdForm({ ...prodForm, district: e.target.value })}
              placeholder="District *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={prodForm.state}
              onChange={(e) => setProdForm({ ...prodForm, state: e.target.value })}
              placeholder="State *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              value={prodForm.imageUrl}
              onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
              placeholder="Image URL (Optional)"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Upload Product Images (up to 5)
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setProdImages(Array.from(e.target.files || []))}
              className="text-xs"
            />
          </div>

          <textarea
            rows={3}
            required
            value={prodForm.description}
            onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
            placeholder="Describe harvest freshness, variety, and packaging..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />

          {/* Optional Deal Config */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
            <label className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <input
                type="checkbox"
                checked={prodForm.isDeal}
                onChange={(e) => setProdForm({ ...prodForm, isDeal: e.target.checked })}
              />
              Activate Special Deal / Bulk / Festival Offer
            </label>
            {prodForm.isDeal && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={prodForm.dealType}
                  onChange={(e) => setProdForm({ ...prodForm, dealType: e.target.value })}
                  className="rounded-xl border border-amber-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="Daily Deal">Daily Deal</option>
                  <option value="Weekly Deal">Weekly Deal</option>
                  <option value="Festival Offer">Festival Offer</option>
                  <option value="Bulk Purchase">Bulk Purchase</option>
                  <option value="Surplus Offer">Surplus Offer</option>
                </select>
                <input
                  type="number"
                  required
                  value={prodForm.discountedPrice}
                  onChange={(e) => setProdForm({ ...prodForm, discountedPrice: e.target.value })}
                  placeholder="Discounted Price ₹"
                  className="rounded-xl border border-amber-200 px-3 py-2 text-sm bg-white"
                />
                <input
                  type="date"
                  required
                  value={prodForm.dealExpiryDate}
                  onChange={(e) => setProdForm({ ...prodForm, dealExpiryDate: e.target.value })}
                  className="rounded-xl border border-amber-200 px-3 py-2 text-sm bg-white"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#166534] text-white font-bold text-sm"
          >
            {editingId ? 'Save Changes' : 'Publish Product'}
          </button>
        </form>
      )}

      {(activeTab === 'manage-products' || activeTab === 'deals') && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              {activeTab === 'deals' ? 'Active Special Deals' : 'Manage My Products'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setActiveTab('add-product');
              }}
              className="px-3.5 py-2 rounded-xl bg-[#166534] text-white text-xs font-bold"
            >
              + Add Product
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(activeTab === 'deals'
              ? myProducts.filter((p) => p.deal?.isActive)
              : myProducts
            ).map((p) => (
              <div
                key={p._id}
                className="border border-emerald-100 rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={
                      p.images?.[0]
                        ? resolveImageUrl(p.images[0])
                        : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80'
                    }
                    alt={p.name}
                    className="w-16 h-16 rounded-xl object-cover"
                  />
                  <div>
                    <p className="font-bold text-sm text-slate-900">{p.name}</p>
                    <p className="text-xs text-[#166534] font-bold">
                      ₹{p.pricePerKg}/{p.unit} • Stock: {p.availableQuantity}
                    </p>
                    {p.deal?.isActive && (
                      <span className="inline-block text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold mt-1">
                        {p.deal.dealType} ({p.deal.discountPercentage}% OFF)
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditProduct(p)}
                    className="p-2 rounded-xl bg-emerald-50 text-[#166534]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p._id)}
                    className="p-2 rounded-xl bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Incoming Orders</h2>
          {orders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders received yet.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div key={ord._id} className="border border-emerald-100 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#166534]">{ord.orderNumber}</p>
                      <p className="text-xs text-slate-600">
                        Buyer: {ord.buyer?.fullName} ({ord.buyer?.mobile}) •{' '}
                        {ord.deliveryAddress?.district}, {ord.deliveryAddress?.state}
                      </p>
                    </div>
                    <select
                      value={ord.orderStatus}
                      onChange={(e) => handleOrderStatus(ord._id, e.target.value)}
                      className="rounded-xl border border-emerald-200 px-3 py-1.5 text-xs font-bold bg-[#F8FAF5]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="text-xs space-y-1">
                    {ord.items.map((it, i) => (
                      <div key={i} className="flex justify-between">
                        <span>
                          {it.name} × {it.quantity} {it.unit}
                        </span>
                        <span className="font-bold">₹{it.subtotal}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'lease-requests' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">My Agricultural Lease Requests</h2>
          {leaseRequests.length === 0 ? (
            <p className="text-sm text-slate-500">You have not submitted any lease requests yet.</p>
          ) : (
            <div className="space-y-3">
              {leaseRequests.map((req) => (
                <div key={req._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900">{req.landListing?.title}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-[#166534]">
                      {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Duration: {req.proposedDuration} • Crops: {req.intendedCrops}
                  </p>
                  {req.landownerRemarks && (
                    <p className="text-xs text-[#166534] mt-1">
                      Landowner Note: {req.landownerRemarks}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default FarmerDashboard;

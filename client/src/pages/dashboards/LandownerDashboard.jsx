import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  Map,
  FileText,
  User,
  Settings,
  Trash2,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import ProfileSettingsTab from './ProfileSettingsTab';

const LEASE_STATUSES = ['Pending', 'Accepted', 'Rejected', 'Under Discussion', 'Agreement Completed'];

const LandownerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [myLands, setMyLands] = useState([]);
  const [leaseRequests, setLeaseRequests] = useState([]);
  const [landImages, setLandImages] = useState([]);

  const [form, setForm] = useState({
    title: '',
    location: '',
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    totalAcreage: '',
    soilType: 'Red Soil',
    waterAvailability: 'Good',
    irrigationFacilities: 'Borewell + Drip',
    electricityAvailability: true,
    roadAccessibility: 'Paved Road Access',
    suitableCrops: 'Vegetables, Millets',
    leaseDuration: '2 Years',
    rentalPrice: '',
    rentalPeriodUnit: 'per year',
    additionalInfo: '',
    imageUrl: '',
  });

  const loadData = async () => {
    const [lRes, rRes] = await Promise.allSettled([
      api.get('/lands/my-listings'),
      api.get('/lands/lease-requests/mine'),
    ]);
    if (lRes.status === 'fulfilled') setMyLands(lRes.value.data.lands || []);
    if (rRes.status === 'fulfilled') setLeaseRequests(rRes.value.data.requests || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add-land', label: 'Add Land Listing', icon: PlusCircle },
    { id: 'my-lands', label: 'My Land Listings', icon: Map },
    { id: 'lease-requests', label: 'Lease Requests', icon: FileText },
    { id: 'messages', label: 'Messages', icon: MessageSquare, to: '/messages' },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleCreateLand = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null) fd.append(k, v);
      });
      for (const file of landImages) fd.append('images', file);
      await api.post('/lands', fd);
      toast.success('Agricultural land listed!');
      setLandImages([]);
      setActiveTab('my-lands');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create land listing');
    }
  };

  const handleDeleteLand = async (id) => {
    if (!window.confirm('Delete this land listing?')) return;
    await api.delete(`/lands/${id}`);
    toast.success('Land listing removed');
    loadData();
  };

  const handleLeaseStatus = async (reqId, status) => {
    try {
      await api.put(`/lands/lease-requests/${reqId}/status`, { status });
      toast.success(`Lease request marked as ${status}`);
      loadData();
    } catch {
      toast.error('Failed to update lease request');
    }
  };

  return (
    <DashboardLayout
      title="Landowner Dashboard"
      sidebarItems={sidebarItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-[#166534] to-[#15803d] text-white rounded-3xl p-6">
            <h2 className="text-2xl font-extrabold">Welcome, {user?.fullName}!</h2>
            <p className="text-xs text-emerald-100 mt-1">
              Manage your agricultural land listings and connect with verified farmers seeking
              cultivation leases.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <span className="text-xs text-slate-500">Listed Plots</span>
              <p className="text-2xl font-extrabold text-[#166534] mt-1">{myLands.length}</p>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <span className="text-xs text-slate-500">Total Lease Requests</span>
              <p className="text-2xl font-extrabold text-[#166534] mt-1">{leaseRequests.length}</p>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <span className="text-xs text-slate-500">Pending Requests</span>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {leaseRequests.filter((r) => r.status === 'Pending').length}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'add-land' && (
        <form
          onSubmit={handleCreateLand}
          className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4 max-w-3xl"
        >
          <h2 className="text-lg font-extrabold text-slate-900">List Agricultural Land</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Land Title (e.g. 5 Acres Irrigated Plot) *"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Location / Landmark *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              placeholder="Village"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              placeholder="District *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="State *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              step="0.1"
              required
              value={form.totalAcreage}
              onChange={(e) => setForm({ ...form, totalAcreage: e.target.value })}
              placeholder="Total Acreage *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <select
              value={form.soilType}
              onChange={(e) => setForm({ ...form, soilType: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            >
              <option value="Red Soil">Red Soil</option>
              <option value="Black Cotton">Black Cotton</option>
              <option value="Alluvial">Alluvial</option>
              <option value="Sandy Loam">Sandy Loam</option>
              <option value="Loamy">Loamy</option>
            </select>
            <select
              value={form.waterAvailability}
              onChange={(e) => setForm({ ...form, waterAvailability: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            >
              <option value="Abundant">Abundant Water</option>
              <option value="Good">Good Water</option>
              <option value="Moderate">Moderate Water</option>
              <option value="Seasonal">Seasonal</option>
            </select>
            <input
              required
              value={form.irrigationFacilities}
              onChange={(e) => setForm({ ...form, irrigationFacilities: e.target.value })}
              placeholder="Irrigation Facilities *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={form.leaseDuration}
              onChange={(e) => setForm({ ...form, leaseDuration: e.target.value })}
              placeholder="Lease Duration (e.g. 3 Years) *"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                required
                value={form.rentalPrice}
                onChange={(e) => setForm({ ...form, rentalPrice: e.target.value })}
                placeholder="Rental Price ₹ *"
                className="w-2/3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <select
                value={form.rentalPeriodUnit}
                onChange={(e) => setForm({ ...form, rentalPeriodUnit: e.target.value })}
                className="w-1/3 rounded-xl border border-slate-200 px-2 py-2.5 text-sm"
              >
                <option value="per year">per year</option>
                <option value="per season">per season</option>
                <option value="per month">per month</option>
              </select>
            </div>
            <input
              value={form.suitableCrops}
              onChange={(e) => setForm({ ...form, suitableCrops: e.target.value })}
              placeholder="Suitable Crops (comma separated)"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="Image URL (Optional)"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setLandImages(Array.from(e.target.files || []))}
            className="text-xs"
          />

          <textarea
            rows={3}
            value={form.additionalInfo}
            onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
            placeholder="Additional land details (fencing, storage shed, power connection)..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#166534] text-white font-bold text-sm"
          >
            Publish Land Listing
          </button>
        </form>
      )}

      {activeTab === 'my-lands' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">My Land Listings</h2>
          <div className="space-y-3">
            {myLands.map((l) => (
              <div
                key={l._id}
                className="p-4 rounded-2xl border border-emerald-100 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-slate-900">{l.title}</p>
                  <p className="text-xs text-slate-500">
                    {l.totalAcreage} Acres • {l.district}, {l.state} • ₹{l.rentalPrice}{' '}
                    {l.rentalPeriodUnit} ({l.status})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteLand(l._id)}
                  className="p-2 rounded-xl bg-red-50 text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'lease-requests' && (
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Incoming Lease Requests</h2>
          {leaseRequests.length === 0 ? (
            <p className="text-sm text-slate-500">No lease requests received yet.</p>
          ) : (
            <div className="space-y-3">
              {leaseRequests.map((req) => (
                <div
                  key={req._id}
                  className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{req.landListing?.title}</p>
                      <p className="text-xs text-slate-600">
                        Farmer: {req.farmer?.fullName} ({req.farmer?.mobile}) • Duration:{' '}
                        {req.proposedDuration}
                      </p>
                    </div>
                    <select
                      value={req.status}
                      onChange={(e) => handleLeaseStatus(req._id, e.target.value)}
                      className="rounded-xl border border-emerald-200 px-3 py-1.5 text-xs font-bold bg-white"
                    >
                      {LEASE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-slate-700">
                    <strong>Intended Crops:</strong> {req.intendedCrops} — {req.message}
                  </p>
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

export default LandownerDashboard;

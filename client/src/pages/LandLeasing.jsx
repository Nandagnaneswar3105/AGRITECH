import { useEffect, useState } from 'react';
import { MapPin, Droplets, Zap, Search, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

const LandLeasing = () => {
  const { user } = useAuth();
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    state: '',
    minAcreage: '',
    maxPrice: '',
    soilType: 'All',
  });

  const [selectedLand, setSelectedLand] = useState(null);
  const [leaseForm, setLeaseForm] = useState({
    proposedDuration: '2 Years',
    intendedCrops: '',
    message: '',
  });

  const fetchLands = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.get('/lands', { params: filters });
      setLands(data.lands || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLands();
  }, []);

  const handleLeaseSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login as a Farmer to submit a lease request');
    if (!['farmer', 'admin'].includes(user.role)) {
      return toast.error('Only registered Farmers can submit agricultural lease requests');
    }
    try {
      await api.post('/lands/lease-requests', {
        landListingId: selectedLand._id,
        ...leaseForm,
      });
      toast.success('Lease request sent to landowner!');
      setSelectedLand(null);
      setLeaseForm({ proposedDuration: '2 Years', intendedCrops: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit lease request');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Agricultural Land Leasing
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Find fertile farmland with verified soil, water, irrigation, and road access details
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={fetchLands}
        className="bg-white rounded-2xl border border-emerald-100 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-xs"
      >
        <input
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Search title or district..."
          className="lg:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          value={filters.state}
          onChange={(e) => setFilters({ ...filters, state: e.target.value })}
          placeholder="State"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="number"
          value={filters.minAcreage}
          onChange={(e) => setFilters({ ...filters, minAcreage: e.target.value })}
          placeholder="Min Acres"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="number"
          value={filters.maxPrice}
          onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          placeholder="Max Rent ₹"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] text-white font-semibold text-sm py-2"
        >
          <Search className="w-4 h-4" /> Filter
        </button>
      </form>

      {/* Listings */}
      {loading ? (
        <div className="h-64 rounded-3xl bg-emerald-50 animate-pulse" />
      ) : lands.length === 0 ? (
        <div className="bg-white rounded-2xl border border-emerald-100 p-10 text-center text-slate-600">
          No agricultural land listings matched your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lands.map((land) => (
            <div
              key={land._id}
              className="bg-white rounded-3xl border border-emerald-100 overflow-hidden shadow-xs flex flex-col"
            >
              <img
                src={
                  land.images?.[0]
                    ? resolveImageUrl(land.images[0])
                    : 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80'
                }
                alt={land.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-5 flex-1 flex flex-col space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#166534] font-bold">
                    {land.totalAcreage} Acres • {land.soilType}
                  </span>
                  <span className="font-semibold text-emerald-700">{land.status}</span>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{land.title}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  {land.location}, {land.district}, {land.state}
                </p>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-[#F8FAF5] p-3 rounded-xl">
                  <span className="flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-blue-600" /> Water: {land.waterAvailability}
                  </span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Power:{' '}
                    {land.electricityAvailability ? 'Yes' : 'No'}
                  </span>
                  <span className="col-span-2">Irrigation: {land.irrigationFacilities}</span>
                  <span className="col-span-2">
                    Suitable: {land.suitableCrops?.join(', ') || 'Multi-crop'}
                  </span>
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-extrabold text-[#166534]">
                      ₹{land.rentalPrice?.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {land.rentalPeriodUnit} • {land.leaseDuration}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${
                        land.coordinates?.lat || 17.385
                      }&mlon=${land.coordinates?.lng || 78.4867}#map=12/${
                        land.coordinates?.lat || 17.385
                      }/${land.coordinates?.lng || 78.4867}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-xl border border-emerald-200 text-[#166534] text-xs font-semibold hover:bg-emerald-50"
                    >
                      Map
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelectedLand(land)}
                      className="px-3.5 py-2 rounded-xl bg-[#166534] text-white text-xs font-bold hover:bg-[#14532d]"
                    >
                      Request Lease
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lease Request Modal */}
      {selectedLand && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              Submit Lease Request: {selectedLand.title}
            </h3>
            <p className="text-xs text-slate-500">
              Landowner: {selectedLand.landowner?.fullName} ({selectedLand.district},{' '}
              {selectedLand.state})
            </p>
            <form onSubmit={handleLeaseSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Proposed Duration
                </label>
                <input
                  required
                  value={leaseForm.proposedDuration}
                  onChange={(e) => setLeaseForm({ ...leaseForm, proposedDuration: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Intended Crops
                </label>
                <input
                  required
                  value={leaseForm.intendedCrops}
                  onChange={(e) => setLeaseForm({ ...leaseForm, intendedCrops: e.target.value })}
                  placeholder="e.g. Organic Vegetables, Turmeric"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message to Landowner
                </label>
                <textarea
                  rows={3}
                  required
                  value={leaseForm.message}
                  onChange={(e) => setLeaseForm({ ...leaseForm, message: e.target.value })}
                  placeholder="Share your farming experience and lease terms..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedLand(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#166534] text-white text-xs font-bold"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandLeasing;

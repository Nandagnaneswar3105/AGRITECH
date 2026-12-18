import { useEffect, useState } from 'react';
import { Search, TrendingUp, TrendingDown, Info, BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../services/api';

const MarketPrices = () => {
  const [prices, setPrices] = useState([]);
  const [liveMeta, setLiveMeta] = useState(null);
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    cropName: '',
    state: '',
    district: '',
    marketName: '',
  });

  const loadPrices = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.get('/market/prices', { params: filters });
      const list = data.prices || [];
      setPrices(list);
      setLiveMeta(data.liveMeta);
      if (list.length > 0) setSelectedPrice(list[0]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrices();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Agricultural Market Price Intelligence
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Compare mandi modal, minimum, maximum, and historical prices across districts and states
        </p>
      </div>

      {liveMeta && (
        <div
          className={`rounded-2xl p-4 border flex items-start gap-3 text-xs ${
            liveMeta.liveApiAvailable
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Data Source Status: {liveMeta.sourceNote}</p>
            {!liveMeta.liveApiAvailable && (
              <p className="mt-0.5">
                Live Agmarknet feed is currently unavailable (no API key configured). Displaying
                clearly labelled sample reference records stored in MongoDB — not fabricated live
                mandi quotes.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Search Form */}
      <form
        onSubmit={loadPrices}
        className="bg-white rounded-2xl border border-emerald-100 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 shadow-xs"
      >
        <input
          type="text"
          value={filters.cropName}
          onChange={(e) => setFilters({ ...filters, cropName: e.target.value })}
          placeholder="Crop Name (e.g. Tomato, Paddy)"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={filters.state}
          onChange={(e) => setFilters({ ...filters, state: e.target.value })}
          placeholder="State (e.g. Telangana)"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={filters.district}
          onChange={(e) => setFilters({ ...filters, district: e.target.value })}
          placeholder="District"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={filters.marketName}
          onChange={(e) => setFilters({ ...filters, marketName: e.target.value })}
          placeholder="Market / Mandi Name"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-semibold text-sm py-2"
        >
          <Search className="w-4 h-4" /> Search Prices
        </button>
      </form>

      {/* Charts */}
      {prices.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs">
            <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-[#166534]" />
              Market-Wise Modal Price Comparison (₹ / Quintal)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={prices.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="marketName" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="modalPrice" fill="#166534" radius={[6, 6, 0, 0]} name="Modal Price" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {selectedPrice && (
            <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs">
              <h2 className="font-bold text-slate-900 mb-1">
                Historical Price Trend: {selectedPrice.cropName} ({selectedPrice.marketName})
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Select any row below to inspect its recent trend
              </p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedPrice.historicalTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="modalPrice"
                      stroke="#22C55E"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#166534' }}
                      name="Modal Price (₹)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Price Table */}
      <div className="bg-white rounded-2xl border border-emerald-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-emerald-50 text-[#166534] text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Mandi / Market</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Min ₹</th>
                <th className="px-4 py-3">Max ₹</th>
                <th className="px-4 py-3">Modal ₹</th>
                <th className="px-4 py-3">Avg ₹</th>
                <th className="px-4 py-3">Prev ₹</th>
                <th className="px-4 py-3">Trend</th>
                <th className="px-4 py-3">Source & Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-500">
                    Loading market prices...
                  </td>
                </tr>
              ) : prices.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-500">
                    No market price records matched your search.
                  </td>
                </tr>
              ) : (
                prices.map((row) => {
                  const diff = row.modalPrice - row.previousPrice;
                  return (
                    <tr
                      key={row._id}
                      onClick={() => setSelectedPrice(row)}
                      className={`cursor-pointer hover:bg-emerald-50/50 transition ${
                        selectedPrice?._id === row._id ? 'bg-emerald-50/70' : ''
                      }`}
                    >
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {row.cropName}
                        <span className="block text-[11px] font-normal text-slate-500">
                          {row.variety}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">{row.marketName}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {row.district}, {row.state}
                      </td>
                      <td className="px-4 py-3">₹{row.minPrice}</td>
                      <td className="px-4 py-3">₹{row.maxPrice}</td>
                      <td className="px-4 py-3 font-extrabold text-[#166534]">₹{row.modalPrice}</td>
                      <td className="px-4 py-3">₹{row.averagePrice}</td>
                      <td className="px-4 py-3 text-slate-500">₹{row.previousPrice}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${
                            diff >= 0 ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {diff >= 0 ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          {diff >= 0 ? `+₹${diff}` : `-₹${Math.abs(diff)}`}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-500">
                        <span className="block font-medium">
                          {row.isDemoData ? 'Sample Reference' : row.source}
                        </span>
                        {new Date(row.updatedAt || row.priceDate).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MarketPrices;

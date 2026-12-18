import { useEffect, useState } from 'react';
import { TrendingUp, ShieldAlert, Info, Megaphone, Search } from 'lucide-react';
import api from '../services/api';

const RiskPrediction = () => {
  const [cropName, setCropName] = useState('Tomato');
  const [state, setState] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadForecast = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.get('/market/risk-prediction', {
        params: { cropName, state },
      });
      setPrediction(data.prediction);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForecast();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Agricultural Risk & Market Forecast
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Decision-support estimates combining reference market prices, weather risks, and verified
          platform announcements
        </p>
      </div>

      <form
        onSubmit={loadForecast}
        className="bg-white rounded-2xl border border-emerald-100 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <input
          value={cropName}
          onChange={(e) => setCropName(e.target.value)}
          placeholder="Crop Name (e.g. Tomato, Paddy, Turmeric)"
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
        />
        <input
          value={state}
          onChange={(e) => setState(e.target.value)}
          placeholder="State (Optional)"
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] text-white font-bold text-sm py-2.5"
        >
          <Search className="w-4 h-4" /> Analyze Risk & Trends
        </button>
      </form>

      {!loading && prediction && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Forecast Uncertainty & Data Sources Notice</p>
              <p className="mt-0.5">{prediction.uncertaintyNote}</p>
              <p className="mt-1 text-[11px]">
                Sources: {prediction.dataSources?.join(' | ')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Estimated Price Trend ({prediction.cropName})
                </span>
                <TrendingUp className="w-5 h-5 text-[#166534]" />
              </div>
              <p className="text-2xl font-extrabold text-[#166534] mt-2">
                {prediction.priceTrend?.direction} (
                {prediction.priceTrend?.recentChangePercent > 0 ? '+' : ''}
                {prediction.priceTrend?.recentChangePercent}%)
              </p>
              <p className="text-xs text-slate-600 mt-2">{prediction.priceTrend?.projectedBand}</p>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <span className="text-xs font-semibold text-slate-500">Estimated Demand Trend</span>
              <p className="text-sm font-semibold text-slate-800 mt-2">{prediction.demandTrend}</p>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 p-5">
              <span className="text-xs font-semibold text-slate-500">
                Reference Modal Average
              </span>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">
                {prediction.priceTrend?.currentAverageModal
                  ? `₹${prediction.priceTrend.currentAverageModal} / qtl`
                  : 'N/A'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Region: {prediction.state}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-emerald-100 p-6 space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-500" /> Production & Weather Risks
              </h3>
              <div>
                <p className="text-xs font-bold text-slate-700 mb-1">Production & Supply Factors</p>
                <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                  {prediction.productionRisks?.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700 mb-1">Weather-Related Risks</p>
                <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                  {prediction.weatherRisks?.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 p-6 space-y-4">
              <h3 className="font-bold text-slate-900">Suggested Risk Management Strategies</h3>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-2">
                {prediction.riskManagementStrategies?.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Official Platform Announcements */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-6">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Megaphone className="w-5 h-5 text-[#166534]" /> Verified Agricultural Policy &
              Advisory Announcements
            </h3>
            {prediction.policyAnnouncements?.length === 0 ? (
              <p className="text-sm text-slate-500">No active announcements published.</p>
            ) : (
              <div className="space-y-3">
                {prediction.policyAnnouncements?.map((ann, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-[#F8FAF5] border border-emerald-100">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#166534]">{ann.title}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-[#166534]">
                        {ann.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{ann.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskPrediction;

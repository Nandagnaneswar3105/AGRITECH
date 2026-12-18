import { useState } from 'react';
import { Sprout, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const CropRecommendations = () => {
  const [form, setForm] = useState({
    state: 'Telangana',
    district: 'Rangareddy',
    season: 'Kharif',
    soilType: 'Red Soil',
    soilPh: '6.5',
    temperature: '29',
    rainfall: '800',
    waterAvailability: 'Moderate',
    landArea: '4',
    irrigationFacilities: 'Drip + Borewell',
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/ai/crop-recommendations', form);
      setResult(data.recommendation);
      toast.success('Crop recommendations generated');
    } catch {
      toast.error('Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Seasonal Crop Recommendation System
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Get Kharif, Rabi, and Zaid crop plans tailored to your location, soil, rainfall, and
          irrigation profile
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
          <input
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            required
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
          <input
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            required
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Season</label>
          <select
            value={form.season}
            onChange={(e) => setForm({ ...form, season: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="Kharif">Kharif (Monsoon)</option>
            <option value="Rabi">Rabi (Winter)</option>
            <option value="Zaid">Zaid (Summer)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Soil Type</label>
          <select
            value={form.soilType}
            onChange={(e) => setForm({ ...form, soilType: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="Red Soil">Red Soil</option>
            <option value="Black Cotton">Black Cotton</option>
            <option value="Alluvial">Alluvial</option>
            <option value="Sandy Loam">Sandy Loam</option>
            <option value="Clay Loam">Clay Loam</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Soil pH</label>
          <input
            type="number"
            step="0.1"
            value={form.soilPh}
            onChange={(e) => setForm({ ...form, soilPh: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Avg Temp (°C)</label>
          <input
            type="number"
            value={form.temperature}
            onChange={(e) => setForm({ ...form, temperature: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Rainfall (mm)</label>
          <input
            type="number"
            value={form.rainfall}
            onChange={(e) => setForm({ ...form, rainfall: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Water Availability</label>
          <select
            value={form.waterAvailability}
            onChange={(e) => setForm({ ...form, waterAvailability: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="Abundant">Abundant</option>
            <option value="Moderate">Moderate</option>
            <option value="Limited">Limited / Rainfed</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Land Area (Acres)</label>
          <input
            type="number"
            step="0.5"
            value={form.landArea}
            onChange={(e) => setForm({ ...form, landArea: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-bold text-sm"
          >
            <Sprout className="w-4 h-4" />
            {loading ? 'Generating...' : 'Recommend Crops'}
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{result.disclaimer}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {result.recommendations?.map((crop, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-[#166534]">{crop.cropName}</h3>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-[#166534]">
                    {crop.expectedGrowingDuration}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{crop.suitablePlantingSeason}</p>

                <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                  <p>
                    <strong className="text-slate-900">Water:</strong> {crop.waterRequirements}
                  </p>
                  <p>
                    <strong className="text-slate-900">Soil:</strong> {crop.soilRequirements}
                  </p>
                  <p>
                    <strong className="text-slate-900">Fertilizer:</strong>{' '}
                    {crop.fertilizerConsiderations}
                  </p>
                  <p>
                    <strong className="text-slate-900">Est. Production:</strong>{' '}
                    {crop.estimatedProductionRange}
                  </p>
                  <p>
                    <strong className="text-slate-900">Market Demand:</strong>{' '}
                    {crop.potentialMarketDemand}
                  </p>
                  <p>
                    <strong className="text-slate-900">Est. Cost:</strong> {crop.estimatedCost}
                  </p>
                  <p>
                    <strong className="text-slate-900">Est. Selling Price:</strong>{' '}
                    {crop.potentialSellingPrice}
                  </p>
                </div>

                {crop.majorRisks?.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-xs font-bold text-amber-800 mb-1">Major Risks:</p>
                    <ul className="list-disc pl-4 text-xs text-amber-900 space-y-0.5">
                      {crop.majorRisks.map((rk, i) => (
                        <li key={i}>{rk}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CropRecommendations;

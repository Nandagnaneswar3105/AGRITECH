import { useEffect, useState } from 'react';
import {
  CloudSun,
  Droplets,
  Wind,
  AlertTriangle,
  Sprout,
  Search,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import api from '../services/api';

const Weather = () => {
  const [location, setLocation] = useState({
    state: 'Telangana',
    district: 'Hyderabad',
    village: '',
  });
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchWeather = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.get('/weather', { params: location });
      setWeather(data.weather);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Weather & Climate Intelligence
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          7-day farming weather forecast, spraying & irrigation advisories, and seasonal climate risk
          patterns
        </p>
      </div>

      {/* Location Selector */}
      <form
        onSubmit={fetchWeather}
        className="bg-white rounded-2xl border border-emerald-100 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 shadow-xs"
      >
        <input
          value={location.state}
          onChange={(e) => setLocation({ ...location, state: e.target.value })}
          placeholder="State (e.g. Telangana)"
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
        />
        <input
          value={location.district}
          onChange={(e) => setLocation({ ...location, district: e.target.value })}
          placeholder="District (e.g. Rangareddy)"
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
        />
        <input
          value={location.village}
          onChange={(e) => setLocation({ ...location, village: e.target.value })}
          placeholder="Village (Optional)"
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-semibold text-sm py-2.5"
        >
          <Search className="w-4 h-4" /> Get Forecast
        </button>
      </form>

      {loading || !weather ? (
        <div className="h-64 rounded-3xl bg-emerald-50 animate-pulse" />
      ) : (
        <>
          {weather.isDemoData && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 flex items-start gap-3 text-xs">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{weather.source}</p>
                <p className="mt-0.5">
                  Configure <code>OPENWEATHER_API_KEY</code> in <code>server/.env</code> for live
                  district weather telemetry.
                </p>
              </div>
            </div>
          )}

          {/* Current Weather + Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-gradient-to-br from-[#166534] to-[#14532d] text-white rounded-3xl p-6 shadow-md">
              <p className="text-xs text-emerald-200">
                {weather.village ? `${weather.village}, ` : ''}
                {weather.district}, {weather.state}
              </p>
              <div className="flex items-center justify-between mt-3">
                <div>
                  <p className="text-5xl font-extrabold">{weather.current?.temperature}°C</p>
                  <p className="text-sm text-emerald-100 mt-1 capitalize">
                    {weather.current?.condition} — {weather.current?.description}
                  </p>
                </div>
                <CloudSun className="w-16 h-16 text-[#22C55E]" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-white/15 text-xs">
                <div>
                  <span className="text-emerald-200 block">Min / Max</span>
                  <span className="font-bold">
                    {weather.current?.minTemp}° / {weather.current?.maxTemp}°C
                  </span>
                </div>
                <div>
                  <span className="text-emerald-200 flex items-center gap-1">
                    <Droplets className="w-3 h-3" /> Humidity
                  </span>
                  <span className="font-bold">{weather.current?.humidity}%</span>
                </div>
                <div>
                  <span className="text-emerald-200 block">Rainfall</span>
                  <span className="font-bold">{weather.current?.rainfall} mm</span>
                </div>
                <div>
                  <span className="text-emerald-200 flex items-center gap-1">
                    <Wind className="w-3 h-3" /> Wind
                  </span>
                  <span className="font-bold">{weather.current?.windSpeed} km/h</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-emerald-100 p-6 space-y-5">
              <div>
                <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500" /> Agricultural Weather Alerts
                </h2>
                {weather.alerts?.length === 0 ? (
                  <p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-xl">
                    No severe weather alerts active for this location.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {weather.alerts?.map((al, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"
                      >
                        <span className="font-bold">
                          [{al.severity}] {al.type}:
                        </span>{' '}
                        {al.message}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-2">
                  <Sprout className="w-5 h-5 text-[#166534]" /> Field Operation Recommendations
                </h2>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {weather.agriculturalRecommendations?.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast */}
          <div className="bg-white rounded-3xl border border-emerald-100 p-6">
            <h2 className="font-bold text-lg text-slate-900 mb-4">7-Day Short-Term Forecast</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weather.forecast?.map((d, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-[#F8FAF5] border border-emerald-100 p-3.5 text-center"
                >
                  <p className="font-bold text-sm text-[#166534]">{d.day}</p>
                  <p className="text-[11px] text-slate-500">{d.date}</p>
                  <p className="text-lg font-extrabold text-slate-900 mt-2">
                    {d.maxTemp}° / {d.minTemp}°
                  </p>
                  <p className="text-xs font-medium text-emerald-700 mt-1">{d.condition}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Rain: {d.rainfallMm} mm</p>
                </div>
              ))}
            </div>
          </div>

          {/* Separate Climate Risk & Historical Patterns Section */}
          <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">
                Climate Risk & Long-Term Indicators
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 mt-1">
                Historical Rainfall & Temperature Context (Distinct from 7-Day Forecast)
              </h2>
              <p className="text-xs text-slate-600 mt-1">{weather.climateRisk?.seasonalPattern}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs">
                <span className="font-bold text-amber-900 block">Drought Risk Indicator</span>
                <span className="text-amber-800">{weather.climateRisk?.droughtRisk}</span>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs">
                <span className="font-bold text-blue-900 block">Flood Risk Indicator</span>
                <span className="text-blue-800">{weather.climateRisk?.floodRisk}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64">
                <h3 className="text-sm font-bold text-slate-800 mb-2">
                  Historical vs Current Monsoon Rainfall (mm)
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weather.climateRisk?.historicalRainfallTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgMm" fill="#86efac" name="Historical Avg (mm)" />
                    <Bar dataKey="currentYearMm" fill="#166534" name="Reference Year (mm)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="h-64">
                <h3 className="text-sm font-bold text-slate-800 mb-2">
                  Seasonal Temperature Trend (°C)
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weather.climateRisk?.temperatureTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="avgTemp"
                      stroke="#166534"
                      strokeWidth={3}
                      name="Avg Temp (°C)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;

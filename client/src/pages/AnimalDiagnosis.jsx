import { useEffect, useState } from 'react';
import { HeartPulse, Upload, AlertTriangle, ShieldAlert, History } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ANIMALS = ['Cow', 'Buffalo', 'Goat', 'Sheep', 'Poultry', 'Other'];

const AnimalDiagnosis = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    animalType: 'Cow',
    animalAge: '',
    animalBreed: '',
    symptomsDescription: '',
    symptomDuration: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/ai/animal-health/history');
      setHistory(data.history || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user?._id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('animalImage', imageFile);

      const { data } = await api.post('/ai/animal-health', fd);
      setDiagnosis(data.diagnosis);
      toast.success('Livestock assessment generated');
      fetchHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to analyze');
    } finally {
      setLoading(false);
    }
  };

  const r = diagnosis?.result;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          AI-Based Animal Health Assistant
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Preliminary livestock care triage for cows, buffaloes, goats, sheep, and poultry — always
          consult a qualified veterinarian for treatment
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs space-y-4 h-fit"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Animal *</label>
              <select
                value={form.animalType}
                onChange={(e) => setForm({ ...form, animalType: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              >
                {ANIMALS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Animal Age</label>
              <input
                value={form.animalAge}
                onChange={(e) => setForm({ ...form, animalAge: e.target.value })}
                placeholder="e.g. 4 years"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Breed (Optional)
              </label>
              <input
                value={form.animalBreed}
                onChange={(e) => setForm({ ...form, animalBreed: e.target.value })}
                placeholder="e.g. Gir, Murrah"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Symptom Duration
              </label>
              <input
                value={form.symptomDuration}
                onChange={(e) => setForm({ ...form, symptomDuration: e.target.value })}
                placeholder="e.g. 2 days"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Upload Animal Photo (Optional)
            </label>
            <label className="cursor-pointer flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-emerald-200 bg-[#F8FAF5] text-xs font-semibold text-[#166534]">
              <Upload className="w-4 h-4" />
              <span>{imageFile ? imageFile.name : 'Choose image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Describe Symptoms *
            </label>
            <textarea
              rows={4}
              required
              value={form.symptomsDescription}
              onChange={(e) => setForm({ ...form, symptomsDescription: e.target.value })}
              placeholder="Describe appetite loss, skin lesions, discharge, limping, fever, swelling..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-bold text-sm"
          >
            <HeartPulse className="w-4 h-4" />
            {loading ? 'Assessing Symptoms...' : 'Get Livestock Guidance'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          {r ? (
            <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs space-y-4">
              {r.isEmergency && (
                <div className="p-4 rounded-2xl bg-red-600 text-white flex items-start gap-3">
                  <ShieldAlert className="w-6 h-6 shrink-0" />
                  <div>
                    <p className="font-extrabold text-sm">EMERGENCY VETERINARY WARNING</p>
                    <p className="text-xs mt-0.5">{r.emergencyWarning}</p>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>{r.disclaimer}</p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100">
                  <span className="text-xs text-slate-500">1. Possible Health Problem</span>
                  <p className="font-bold text-slate-900">{r.possibleHealthProblem}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">2. Observed Symptoms</h4>
                    <ul className="list-disc pl-5 text-slate-700 space-y-1">
                      {r.observedSymptoms?.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">3. Possible Causes</h4>
                    <ul className="list-disc pl-5 text-slate-700 space-y-1">
                      {r.possibleCauses?.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <span className="text-xs text-slate-500">4. Possible Disease Note</span>
                  <p className="font-semibold text-slate-800">{r.possibleDisease}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">5. Preventive Measures</h4>
                    <ul className="list-disc pl-5 text-slate-700 space-y-1">
                      {r.preventiveMeasures?.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1">6. Basic Care Recommendations</h4>
                    <ul className="list-disc pl-5 text-slate-700 space-y-1">
                      {r.basicCareRecommendations?.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 mb-1">7. Recommended Next Steps</h4>
                  <ul className="list-disc pl-5 text-slate-700 space-y-1">
                    {r.recommendedNextSteps?.map((n, i) => <li key={i}>{n}</li>)}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#166534] text-white">
                  <h4 className="font-bold text-sm">8. Veterinary Consultation Advice</h4>
                  <p className="text-xs text-emerald-100 mt-1">{r.veterinaryConsultationAdvice}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-emerald-100 p-10 text-center">
              <HeartPulse className="w-10 h-10 text-[#166534] mx-auto mb-3" />
              <h3 className="font-bold text-slate-900">Livestock Triage Support</h3>
              <p className="text-sm text-slate-500 mt-1">
                Enter animal details and symptoms to receive preventive and veterinary triage
                guidance. No medication dosages are prescribed.
              </p>
            </div>
          )}

          {history.length > 0 && (
            <div className="bg-white rounded-3xl border border-emerald-100 p-6">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-3">
                <History className="w-4 h-4 text-[#166534]" /> Recent Livestock Assessments
              </h3>
              <div className="space-y-2">
                {history.slice(0, 5).map((h) => (
                  <div
                    key={h._id}
                    onClick={() => setDiagnosis(h)}
                    className="cursor-pointer p-3 rounded-xl border border-emerald-100 hover:bg-emerald-50/50 flex justify-between items-center text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{h.animalType}</span> —{' '}
                      <span className="text-slate-600">{h.symptomsDescription.slice(0, 50)}</span>
                    </div>
                    <span className="text-slate-400">
                      {new Date(h.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnimalDiagnosis;

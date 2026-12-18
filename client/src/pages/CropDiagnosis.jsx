import { useEffect, useState } from 'react';
import { Camera, Upload, BrainCircuit, AlertCircle, CheckCircle2, History } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CROPS = [
  'Tomato',
  'Paddy (Rice)',
  'Wheat',
  'Cotton',
  'Turmeric',
  'Chilli',
  'Maize',
  'Mango',
  'Banana',
  'Groundnut',
  'Onion',
  'Potato',
  'Other',
];

const CropDiagnosis = () => {
  const { user } = useAuth();
  const [cropName, setCropName] = useState('Tomato');
  const [customCrop, setCustomCrop] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/ai/crop-disease/history');
      setHistory(data.history || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user?._id]);

  const handleImageSelect = (file) => {
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    const targetCrop = cropName === 'Other' ? customCrop : cropName;
    if (!targetCrop) return toast.error('Please specify crop name');

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('cropName', targetCrop);
      fd.append('symptomsDescription', symptoms);
      if (imageFile) fd.append('cropImage', imageFile);

      const { data } = await api.post('/ai/crop-disease', fd);
      setDiagnosis(data.diagnosis);
      toast.success('Crop analysis complete');
      fetchHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const r = diagnosis?.result;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          AI-Based Crop Disease Detection
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload or capture a clear leaf/crop photo and describe symptoms for preliminary guidance
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs space-y-4 h-fit"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Crop *</label>
            <select
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            >
              {CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {cropName === 'Other' && (
            <input
              type="text"
              required
              value={customCrop}
              onChange={(e) => setCustomCrop(e.target.value)}
              placeholder="Enter crop name"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Upload or Capture Crop Image
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="cursor-pointer flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border-2 border-dashed border-emerald-200 hover:border-[#166534] bg-[#F8FAF5] text-xs font-semibold text-[#166534]">
                <Upload className="w-5 h-5" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageSelect(e.target.files?.[0])}
                />
              </label>

              <label className="cursor-pointer flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border-2 border-dashed border-emerald-200 hover:border-[#166534] bg-[#F8FAF5] text-xs font-semibold text-[#166534]">
                <Camera className="w-5 h-5" />
                <span>Capture Camera</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleImageSelect(e.target.files?.[0])}
                />
              </label>
            </div>
            {preview && (
              <img
                src={preview}
                alt="Crop preview"
                className="mt-3 w-full h-44 object-cover rounded-2xl border border-emerald-100"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Describe Crop Symptoms
            </label>
            <textarea
              rows={4}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g. Yellowing lower leaves, dark brown circular spots, white powdery coating..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-bold text-sm disabled:opacity-60"
          >
            <BrainCircuit className="w-4 h-4" />
            {loading ? 'Analyzing Crop...' : 'Analyze Crop'}
          </button>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-6">
          {r ? (
            <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>{r.disclaimer}</p>
              </div>

              {r.imageUnclear && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-semibold">
                  Tip: No clear image was detected. For higher accuracy, please upload a well-lit,
                  close-up photo of the affected leaf or stem.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#F8FAF5] border border-emerald-100">
                  <span className="text-xs text-slate-500">1. Crop Name</span>
                  <p className="font-bold text-slate-900">{r.cropName}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F8FAF5] border border-emerald-100">
                  <span className="text-xs text-slate-500">2. Possible Disease</span>
                  <p className="font-bold text-[#166534]">{r.possibleDisease}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F8FAF5] border border-emerald-100 sm:col-span-2">
                  <span className="text-xs text-slate-500">3. Disease Identification</span>
                  <p className="text-sm text-slate-800 mt-0.5">{r.diseaseIdentification}</p>
                </div>
                {r.confidenceLevel && (
                  <div className="p-3.5 rounded-2xl bg-[#F8FAF5] border border-emerald-100 sm:col-span-2">
                    <span className="text-xs text-slate-500">4. Confidence Level</span>
                    <p className="font-semibold text-sm text-slate-800">{r.confidenceLevel}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">5. Visible Symptoms</h4>
                  <ul className="list-disc pl-5 text-slate-700 space-y-1">
                    {r.visibleSymptoms?.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">6. Possible Causes</h4>
                  <ul className="list-disc pl-5 text-slate-700 space-y-1">
                    {r.possibleCauses?.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">7. Environmental Conditions</h4>
                  <ul className="list-disc pl-5 text-slate-700 space-y-1">
                    {r.environmentalConditions?.map((e, i) => <li key={i}>{e}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">8. Recommended Treatment</h4>
                  <ul className="list-disc pl-5 text-slate-700 space-y-1">
                    {r.recommendedTreatment?.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">9. Prevention Methods</h4>
                  <ul className="list-disc pl-5 text-slate-700 space-y-1">
                    {r.preventionMethods?.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">10. Organic Treatment Options</h4>
                  <ul className="list-disc pl-5 text-slate-700 space-y-1">
                    {r.organicTreatmentOptions?.map((o, i) => <li key={i}>{o}</li>)}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm space-y-2">
                <div>
                  <h4 className="font-bold text-[#166534]">11. Chemical Treatment Guidance</h4>
                  <p className="text-slate-700 text-xs mt-0.5">{r.chemicalTreatmentGuidance}</p>
                </div>
                <div>
                  <h4 className="font-bold text-[#166534]">12. When to Contact an Expert</h4>
                  <p className="text-slate-700 text-xs mt-0.5">{r.whenToContactExpert}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-emerald-100 p-10 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#22C55E] mx-auto mb-3" />
              <h3 className="font-bold text-slate-900">Ready for Crop Analysis</h3>
              <p className="text-sm text-slate-500 mt-1">
                Submit a crop image or symptom description on the left. Signed-in users automatically
                save reports to history.
              </p>
            </div>
          )}

          {/* Saved History */}
          {history.length > 0 && (
            <div className="bg-white rounded-3xl border border-emerald-100 p-6">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                <History className="w-4 h-4 text-[#166534]" /> Saved Crop Diagnosis Reports
              </h3>
              <div className="space-y-3">
                {history.slice(0, 5).map((item) => (
                  <div
                    key={item._id}
                    onClick={() => setDiagnosis(item)}
                    className="cursor-pointer p-3 rounded-xl border border-emerald-100 hover:bg-emerald-50/50 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      {item.imageUrl && (
                        <img
                          src={resolveImageUrl(item.imageUrl)}
                          alt={item.cropName}
                          className="w-11 h-11 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="font-bold text-sm text-slate-900">{item.cropName}</p>
                        <p className="text-xs text-[#166534]">{item.result?.possibleDisease}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString('en-IN')}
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

export default CropDiagnosis;

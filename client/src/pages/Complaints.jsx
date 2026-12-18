import { useEffect, useState } from 'react';
import { MessageSquareWarning, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const CATEGORIES = [
  'Product Quality',
  'Payment Issues',
  'Delivery Issues',
  'Fraudulent Listings',
  'User Behaviour',
  'Land Leasing',
  'Other Problems',
];

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadComplaints = async () => {
    try {
      const { data } = await api.get('/complaints/mine');
      setComplaints(data.complaints || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('category', category);
      fd.append('subject', subject);
      fd.append('description', description);
      if (imageFile) fd.append('supportingImage', imageFile);

      await api.post('/complaints', fd);
      toast.success('Complaint submitted!');
      setSubject('');
      setDescription('');
      setImageFile(null);
      loadComplaints();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Complaint & Support Center
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Report product quality, payment, delivery, or listing concerns for administrator review
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-3xl border border-emerald-100 p-6 space-y-4 h-fit"
        >
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5 text-[#166534]" /> File a Complaint
          </h2>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief Subject"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your issue in detail..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
          <label className="cursor-pointer flex items-center gap-2 p-3 rounded-xl border border-dashed border-emerald-200 text-xs font-semibold text-[#166534]">
            <Upload className="w-4 h-4" />
            <span>{imageFile ? imageFile.name : 'Attach Supporting Image (Optional)'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#166534] text-white font-bold text-sm"
          >
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-emerald-100 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">My Submitted Complaints</h2>
          {complaints.length === 0 ? (
            <p className="text-sm text-slate-500">No complaints submitted.</p>
          ) : (
            <div className="space-y-3">
              {complaints.map((c) => (
                <div key={c._id} className="p-4 rounded-2xl bg-[#F8FAF5] border border-emerald-100">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">
                      {c.category} — {c.subject || 'Ticket'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-[#166534]">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{c.description}</p>
                  {c.adminResponse && (
                    <div className="mt-2 p-2.5 rounded-xl bg-white border border-emerald-200 text-xs text-[#166534]">
                      <strong>Admin Response:</strong> {c.adminResponse}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Complaints;

import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getDashboardRoute } from '../components/Navbar';

const ROLE_OPTIONS = [
  { value: 'farmer', label: 'Farmer' },
  { value: 'customer', label: 'Customer' },
  { value: 'agricultural_shop', label: 'Agricultural Shop' },
  { value: 'juice_business', label: 'Juice Business' },
  { value: 'goshala', label: 'Goshala' },
  { value: 'landowner', label: 'Landowner' },
];

const Register = () => {
  const [searchParams] = useSearchParams();
  const initialRole = ROLE_OPTIONS.some((r) => r.value === searchParams.get('role'))
    ? searchParams.get('role')
    : 'farmer';

  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState(initialRole);
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    state: 'Telangana',
    district: '',
    village: '',
    address: '',
    // Farmer fields
    farmerId: '',
    farmName: '',
    farmingExperience: '',
    landArea: '',
    mainCrops: '',
    farmingType: 'Organic',
    // Business fields
    shopName: '',
    businessCategory: '',
    businessAddress: '',
    // Landowner fields
    landOwnershipDetails: '',
    availableLandArea: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      return toast.error('Enter a valid 10-digit Indian mobile number');
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('role', role);
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '') fd.append(k, v);
      });
      if (profileImage) {
        fd.append('profileImage', profileImage);
      }

      const data = await register(fd);
      toast.success('Account registered successfully!');
      navigate(getDashboardRoute(data.user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const isBusiness = ['agricultural_shop', 'juice_business', 'goshala'].includes(role);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-emerald-100 shadow-lg p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-[#166534] text-white flex items-center justify-center">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Create Your AgriTech Account</h1>
            <p className="text-xs text-slate-500">
              Select your role below to unlock tailored agricultural tools
            </p>
          </div>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-6">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRole(opt.value)}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                role === opt.value
                  ? 'bg-[#166534] text-white border-[#166534] shadow-xs'
                  : 'bg-[#F8FAF5] text-slate-700 border-emerald-100 hover:border-[#166534]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                name="fullName"
                required
                value={form.fullName}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number (10 digits) *
              </label>
              <input
                name="mobile"
                required
                value={form.mobile}
                onChange={handleChange}
                placeholder="9876543210"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Profile Image (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProfileImage(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirm Password *
              </label>
              <input
                type="password"
                name="confirmPassword"
                required
                minLength={6}
                value={form.confirmPassword}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
              <input
                name="state"
                required
                value={form.state}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">District *</label>
              <input
                name="district"
                required
                value={form.district}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Village</label>
              <input
                name="village"
                value={form.village}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Address *</label>
              <input
                name="address"
                required
                value={form.address}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Role-Specific Fields: Farmer */}
          {role === 'farmer' && (
            <div className="pt-4 border-t border-emerald-100">
              <h3 className="font-bold text-sm text-[#166534] mb-3">Farmer Profile Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  name="farmerId"
                  value={form.farmerId}
                  onChange={handleChange}
                  placeholder="Farmer ID (Optional)"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  name="farmName"
                  required
                  value={form.farmName}
                  onChange={handleChange}
                  placeholder="Farm Name *"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="number"
                  name="farmingExperience"
                  required
                  min="0"
                  value={form.farmingExperience}
                  onChange={handleChange}
                  placeholder="Farming Experience (Years) *"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  name="landArea"
                  required
                  min="0.1"
                  value={form.landArea}
                  onChange={handleChange}
                  placeholder="Land Area (Acres) *"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  name="mainCrops"
                  required
                  value={form.mainCrops}
                  onChange={handleChange}
                  placeholder="Main Crops (comma separated, e.g., Paddy, Tomato) *"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <select
                  name="farmingType"
                  value={form.farmingType}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                >
                  <option value="Organic">Organic</option>
                  <option value="Natural Farming">Natural Farming</option>
                  <option value="Conventional">Conventional</option>
                  <option value="Mixed">Mixed</option>
                  <option value="Hydroponic">Hydroponic</option>
                </select>
              </div>
            </div>
          )}

          {/* Role-Specific Fields: Business / Shop / Juice / Goshala */}
          {isBusiness && (
            <div className="pt-4 border-t border-emerald-100">
              <h3 className="font-bold text-sm text-[#166534] mb-3">Business / Organization Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  name="shopName"
                  required
                  value={form.shopName}
                  onChange={handleChange}
                  placeholder="Shop / Business / Goshala Name *"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  name="businessCategory"
                  required
                  value={form.businessCategory}
                  onChange={handleChange}
                  placeholder="Business Category *"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  name="businessAddress"
                  required
                  value={form.businessAddress}
                  onChange={handleChange}
                  placeholder="Business Address *"
                  className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {/* Role-Specific Fields: Landowner */}
          {role === 'landowner' && (
            <div className="pt-4 border-t border-emerald-100">
              <h3 className="font-bold text-sm text-[#166534] mb-3">Land Ownership Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  name="landOwnershipDetails"
                  required
                  value={form.landOwnershipDetails}
                  onChange={handleChange}
                  placeholder="Ownership Record / Survey Details *"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  name="availableLandArea"
                  required
                  value={form.availableLandArea}
                  onChange={handleChange}
                  placeholder="Available Land Area (Acres) *"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white font-bold text-sm transition disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Register Account'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#166534] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

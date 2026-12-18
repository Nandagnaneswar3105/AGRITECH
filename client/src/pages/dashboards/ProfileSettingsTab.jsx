import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ProfileSettingsTab = ({ mode = 'profile' }) => {
  const { user, farmerProfile, setUser, setFarmerProfile } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    mobile: user?.mobile || '',
    state: user?.state || '',
    district: user?.district || '',
    village: user?.village || '',
    address: user?.address || '',
    preferredLanguage: user?.preferredLanguage || 'en',
    farmName: farmerProfile?.farmName || '',
    farmingExperience: farmerProfile?.farmingExperience || 0,
    landArea: farmerProfile?.landArea || 1,
    mainCrops: (farmerProfile?.mainCrops || []).join(', '),
    farmingType: farmerProfile?.farmingType || 'Organic',
    shopName: user?.businessDetails?.shopName || '',
    businessCategory: user?.businessDetails?.businessCategory || '',
    businessAddress: user?.businessDetails?.businessAddress || '',
    landOwnershipDetails: user?.landownerDetails?.landOwnershipDetails || '',
    availableLandArea: user?.landownerDetails?.availableLandArea || 0,
  });

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/users/profile', form);
      setUser(data.user);
      if (data.farmerProfile) setFarmerProfile(data.farmerProfile);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/users/change-password', passwords);
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="space-y-6">
      {mode === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4"
        >
          <h2 className="text-lg font-extrabold text-slate-900">My Profile Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile</label>
              <input
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">State</label>
              <input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">District</label>
              <input
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Village</label>
              <input
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {user?.role === 'farmer' && (
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Farm Name</label>
                <input
                  value={form.farmName}
                  onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Farming Experience (Years)
                </label>
                <input
                  type="number"
                  value={form.farmingExperience}
                  onChange={(e) => setForm({ ...form, farmingExperience: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Land Area (Acres)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={form.landArea}
                  onChange={(e) => setForm({ ...form, landArea: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Main Crops</label>
                <input
                  value={form.mainCrops}
                  onChange={(e) => setForm({ ...form, mainCrops: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#166534] text-white font-bold text-sm"
          >
            Save Profile
          </button>
        </form>
      )}

      {mode === 'settings' && (
        <form
          onSubmit={handlePasswordChange}
          className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-4 max-w-lg"
        >
          <h2 className="text-lg font-extrabold text-slate-900">Account Security & Password</h2>
          <input
            type="password"
            required
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            placeholder="Current Password"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            placeholder="New Password (min 6 chars)"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#166534] text-white font-bold text-sm"
          >
            Update Password
          </button>
        </form>
      )}
    </div>
  );
};

export default ProfileSettingsTab;

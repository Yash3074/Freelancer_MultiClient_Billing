import { useState, useEffect } from 'react';
import { authApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import countries from '../config/countries.json';

export default function ProfilePage() {
  const { user, updateUserState, refreshUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    businessName: '',
    profession: '',
    phone: '',
    country: 'India',
    currency: 'INR',
    gstin: '',
    pan: '',
    upiId: '',
    address: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
  });

  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        businessName: user.businessName || '',
        profession: user.profession || '',
        phone: user.phone || '',
        country: user.country || 'India',
        currency: user.currency || 'INR',
        gstin: user.gstin || '',
        pan: user.pan || '',
        upiId: user.upiId || '',
        address: user.address || '',
        bankName: user.bankDetails?.bankName || '',
        accountNumber: user.bankDetails?.accountNumber || '',
        ifscCode: user.bankDetails?.ifscCode || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await authApi.updateProfile({
        name: form.name,
        email: form.email,
        businessName: form.businessName,
        profession: form.profession,
        phone: form.phone,
        country: form.country,
        currency: form.currency,
        gstin: form.gstin,
        pan: form.pan,
        upiId: form.upiId,
        address: form.address,
        bankDetails: {
          bankName: form.bankName,
          accountNumber: form.accountNumber,
          ifscCode: form.ifscCode,
        },
      });
      updateUserState(updated);
      toast.success('Profile & bank settings saved!');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      await authApi.uploadLogo(file);
      await refreshUser();
      toast.success('Company logo updated!');
    } catch (err) {
      toast.error(err.message || 'Logo upload failed.');
    } finally {
      setUploadingLogo(false);
    }
  };

  return (
    <section className="tab-content active">
      <header className="page-header">
        <div>
          <h2>Settings &amp; Bank Details</h2>
          <p className="page-desc">
            Configure your freelancer profile, PAN/GSTIN, UPI ID, and invoice branding
          </p>
        </div>
      </header>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 className="card-heading">Brand Logo</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          {user?.logoUrl ? (
            <img
              src={user.logoUrl}
              alt="Company Logo"
              style={{ width: '64px', height: '64px', borderRadius: '12px', objectFit: 'cover' }}
            />
          ) : (
            <div className="user-avatar" style={{ width: '64px', height: '64px', fontSize: '1.4rem' }}>
              ⚡
            </div>
          )}
          <div>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              disabled={uploadingLogo}
            />
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              {uploadingLogo ? 'Uploading...' : 'PNG or JPG displayed on generated invoices.'}
            </p>
          </div>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h3 className="card-heading">Business &amp; Tax Information</h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
          }}
        >
          <div className="form-group">
            <label htmlFor="profName">Full Name</label>
            <input
              id="profName"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="profEmail">Email Address</label>
            <input
              id="profEmail"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="profBusiness">Business / Studio Name</label>
            <input
              id="profBusiness"
              type="text"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              placeholder="e.g., PixelCraft Studio"
            />
          </div>

          <div className="form-group">
            <label htmlFor="profRole">Profession</label>
            <input
              id="profRole"
              type="text"
              value={form.profession}
              onChange={(e) => setForm({ ...form, profession: e.target.value })}
              placeholder="Software Consultant"
            />
          </div>

          <div className="form-group">
            <label htmlFor="profCountry">Country</label>
            <select
              id="profCountry"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            >
              {countries.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="profPhone">Phone</label>
            <input
              id="profPhone"
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="profPan">PAN Number</label>
            <input
              id="profPan"
              type="text"
              value={form.pan}
              onChange={(e) => setForm({ ...form, pan: e.target.value })}
              placeholder="ABCDE1234F"
            />
          </div>

          <div className="form-group">
            <label htmlFor="profGstin">GSTIN</label>
            <input
              id="profGstin"
              type="text"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              placeholder="Optional"
            />
          </div>

          <div className="form-group">
            <label htmlFor="profUpi">UPI ID (for Dynamic QR)</label>
            <input
              id="profUpi"
              type="text"
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              placeholder="name@okicici"
            />
          </div>

          <div className="form-group">
            <label htmlFor="profBank">Bank Name</label>
            <input
              id="profBank"
              type="text"
              value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="profAcc">Account Number</label>
            <input
              id="profAcc"
              type="text"
              value={form.accountNumber}
              onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="profIfsc">IFSC Code</label>
            <input
              id="profIfsc"
              type="text"
              value={form.ifscCode}
              onChange={(e) => setForm({ ...form, ifscCode: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '1rem' }}>
          <label htmlFor="profAddress">Registered Address</label>
          <input
            id="profAddress"
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-gradient" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </section>
  );
}

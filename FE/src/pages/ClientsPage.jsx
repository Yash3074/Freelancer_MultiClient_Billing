import { useState } from 'react';
import { clientApi, aiApi } from '../services/api.js';
import { useAppData } from '../context/AppDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import countries from '../config/countries.json';

const EMPTY_FORM = {
  name: '',
  email: '',
  company: '',
  country: 'India',
  currency: 'INR',
  paymentTermsDays: 15,
  gstin: '',
  address: '',
};

export default function ClientsPage() {
  const { clients, loadClients } = useAppData();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [riskMap, setRiskMap] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await clientApi.update(editingId, form);
        toast.success('Client updated!');
      } else {
        await clientApi.create(form);
        toast.success('New client added!');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadClients();
    } catch (err) {
      toast.error(err.message || 'Failed to save client.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (client) => {
    const cid = client._id || client.id;
    setEditingId(cid);
    setForm({
      name: client.name || '',
      email: client.email || '',
      company: client.company || '',
      country: client.country || 'India',
      currency: client.currency || 'INR',
      paymentTermsDays: client.paymentTermsDays || 15,
      gstin: client.gstin || '',
      address: client.address || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (cid) => {
    if (!window.confirm('Delete this client?')) return;
    try {
      await clientApi.delete(cid);
      await loadClients();
      toast.success('Client removed.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete client.');
    }
  };

  const handleCheckRisk = async (cid) => {
    if (riskMap[cid]?.visible) {
      setRiskMap((prev) => ({ ...prev, [cid]: { ...prev[cid], visible: false } }));
      return;
    }

    setRiskMap((prev) => ({
      ...prev,
      [cid]: { visible: true, loading: true, data: null },
    }));

    try {
      const res = await aiApi.predictClientRisk(cid);
      setRiskMap((prev) => ({
        ...prev,
        [cid]: { visible: true, loading: false, data: res },
      }));
    } catch {
      setRiskMap((prev) => ({
        ...prev,
        [cid]: {
          visible: true,
          loading: false,
          data: { riskLevel: 'Unavailable', recommendation: 'Could not compute AI risk right now.' },
        },
      }));
    }
  };

  return (
    <section className="tab-content active">
      <header className="page-header">
        <div>
          <h2>Manage Clients</h2>
          <p className="page-desc">
            Multi-currency client directory with AI payment reliability scoring
          </p>
        </div>
      </header>

      <form className="card" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
        <h3 className="card-heading">{editingId ? 'Edit Client' : 'Add New Client'}</h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
          }}
        >
          <div className="form-group">
            <label htmlFor="clientName">Client Name *</label>
            <input
              id="clientName"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Acme Corp"
            />
          </div>

          <div className="form-group">
            <label htmlFor="clientEmail">Client Email *</label>
            <input
              id="clientEmail"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="billing@acme.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="clientCompany">Company</label>
            <input
              id="clientCompany"
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="Acme Inc."
            />
          </div>

          <div className="form-group">
            <label htmlFor="clientCountry">Country</label>
            <select
              id="clientCountry"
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
            <label htmlFor="clientCurrency">Billing Currency</label>
            <select
              id="clientCurrency"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            >
              {['INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'SGD'].map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="clientTerms">Payment Terms (Days)</label>
            <input
              id="clientTerms"
              type="number"
              min={1}
              value={form.paymentTermsDays}
              onChange={(e) =>
                setForm({ ...form, paymentTermsDays: Number(e.target.value) || 15 })
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="clientGstin">GSTIN / Tax ID</label>
            <input
              id="clientGstin"
              type="text"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              placeholder="Optional"
            />
          </div>

          <div className="form-group">
            <label htmlFor="clientAddress">Billing Address</label>
            <input
              id="clientAddress"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="City, State, Postal Code"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
          <button type="submit" className="btn-gradient" disabled={submitting}>
            {submitting ? 'Saving...' : editingId ? 'Update Client' : 'Save Client'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {clients.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">👥</div>
          <p>No clients registered yet. Add your first client above.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {clients.map((c) => {
            const cid = c._id || c.id;
            const risk = riskMap[cid];
            return (
              <div key={cid} className="card client-card">
                <div className="card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div className="client-avatar">{c.name?.charAt(0).toUpperCase()}</div>
                    <div>
                      <h3>{c.name}</h3>
                      <p className="client-company-tag">{c.company || 'Individual Client'}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                      onClick={() => handleCheckRisk(cid)}
                    >
                      🤖 AI Health
                    </button>
                    <button type="button" className="btn-edit" onClick={() => handleEdit(c)}>
                      Edit
                    </button>
                    <button type="button" className="btn-delete" onClick={() => handleDelete(cid)}>
                      Delete
                    </button>
                  </div>
                </div>

                <div className="client-meta">
                  <span>
                    <strong>Email:</strong> {c.email}
                  </span>
                  <span>
                    <strong>Location:</strong> {c.country}
                  </span>
                  <span>
                    <strong>Currency:</strong> {c.currency}
                  </span>
                  <span>
                    <strong>Terms:</strong> Net-{c.paymentTermsDays || 15} days
                  </span>
                  <span>
                    <strong>GSTIN:</strong> {c.gstin || 'N/A'}
                  </span>
                </div>

                <p style={{ marginTop: '0.75rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-main)' }}>Address:</strong>{' '}
                  {c.address || 'Not specified'}
                </p>

                {risk?.visible && (
                  <div
                    className="ai-risk-box"
                    style={{
                      marginTop: '1rem',
                      padding: '0.85rem',
                      background: 'rgba(99,102,241,0.08)',
                      border: '1px solid rgba(99,102,241,0.2)',
                      borderRadius: '8px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.4rem',
                      }}
                    >
                      <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--accent-cyan)' }}>
                        🧠 AI Payment Risk Analysis
                      </span>
                      <span className="badge badge-paid">
                        {risk.loading ? 'Analyzing...' : risk.data?.riskLevel || 'Low Risk'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.83rem', color: 'var(--text-main)', margin: 0 }}>
                      {risk.loading
                        ? 'Evaluating historical invoice settlement...'
                        : risk.data?.recommendation || risk.data?.summary || 'Healthy payment pattern.'}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

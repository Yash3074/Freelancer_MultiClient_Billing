import { useState, useMemo } from 'react';
import { invoiceApi } from '../services/api.js';
import { useAppData } from '../context/AppDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatINR } from '../utils/formatters.js';

export default function InvoicesPage() {
  const { invoices, loadInvoices } = useAppData();
  const toast = useToast();

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNum = inv.invoiceNumber?.toLowerCase().includes(q);
        const matchClient = inv.client?.name?.toLowerCase().includes(q);
        if (!matchNum && !matchClient) return false;
      }
      return true;
    });
  }, [invoices, statusFilter, searchQuery]);

  const handleMarkPaid = async (inv) => {
    const id = inv._id || inv.id;
    try {
      await invoiceApi.updateStatus(id, 'Fully Paid', inv.totalAmount);
      await loadInvoices();
      toast.success(`Invoice ${inv.invoiceNumber} marked Fully Paid!`);
    } catch (err) {
      toast.error(err.message || 'Failed to update invoice.');
    }
  };

  const handleDelete = async (inv) => {
    const id = inv._id || inv.id;
    if (!window.confirm(`Delete invoice ${inv.invoiceNumber || id}?`)) return;
    try {
      await invoiceApi.delete(id);
      await loadInvoices();
      toast.success('Invoice deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete invoice.');
    }
  };

  return (
    <section className="tab-content active">
      <header className="page-header">
        <div>
          <h2>All Invoices</h2>
          <p className="page-desc">
            {filteredInvoices.length} invoice{filteredInvoices.length !== 1 ? 's' : ''} matching
            your filters
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search invoice # or client..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ minWidth: '220px' }}
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Fully Paid">Fully Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>
      </header>

      {filteredInvoices.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">📄</div>
          <p>No invoices matching your criteria. Create a new invoice or adjust filters.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {filteredInvoices.map((inv) => {
            const id = inv._id || inv.id;
            const badgeClass =
              inv.status === 'Fully Paid'
                ? 'badge-paid'
                : inv.status === 'Partially Paid'
                ? 'badge-partial'
                : 'badge-unpaid';

            const invDateStr = inv.invoiceDate
              ? new Date(inv.invoiceDate).toLocaleDateString()
              : '—';
            const dueDateStr = inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '—';
            const balanceDue = Math.max(0, (inv.totalAmount || 0) - (inv.amountPaid || 0));

            return (
              <div key={id} className="card invoice-card">
                <div className="card-header">
                  <div>
                    <h3>
                      {inv.invoiceNumber || 'INV'} — {inv.client?.name || 'Unknown Client'}
                    </h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Created: {invDateStr} | Due: {dueDateStr}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span className={`badge ${badgeClass}`}>{inv.status}</span>
                  </div>
                </div>

                <div className="client-meta">
                  <span>
                    <strong>Total:</strong> {inv.currency} {(inv.totalAmount || 0).toLocaleString()}
                  </span>
                  <span>
                    <strong>INR Value:</strong> {formatINR(inv.totalINR)}
                  </span>
                  <span>
                    <strong>Received:</strong> {inv.currency} {(inv.amountPaid || 0).toLocaleString()}
                  </span>
                  <span>
                    <strong>Balance Due:</strong> {inv.currency} {balanceDue.toLocaleString()}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setSelectedInvoice(inv)}
                  >
                    👁️ View Details
                  </button>
                  {inv.status !== 'Fully Paid' && (
                    <button
                      type="button"
                      className="btn-gradient"
                      style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
                      onClick={() => handleMarkPaid(inv)}
                    >
                      ✅ Mark Paid
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleDelete(inv)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* INVOICE DETAIL MODAL */}
      {selectedInvoice && (
        <div
          className="auth-wrapper modal-open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedInvoice(null);
          }}
        >
          <div className="auth-card" style={{ maxWidth: '620px' }}>
            <button
              type="button"
              className="auth-close-btn"
              onClick={() => setSelectedInvoice(null)}
            >
              ✕
            </button>
            <h2 style={{ marginBottom: '0.25rem' }}>{selectedInvoice.invoiceNumber}</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Billed to: {selectedInvoice.client?.name} ({selectedInvoice.client?.country})
            </p>

            <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '1rem' }}>
              {(selectedInvoice.items || []).map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid var(--border-glass)',
                  }}
                >
                  <span>
                    {item.description} × {item.quantity}
                  </span>
                  <strong>
                    {selectedInvoice.currency} {(item.quantity * item.rate).toLocaleString()}
                  </strong>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem' }}>
              <strong>Total ({selectedInvoice.currency})</strong>
              <strong>
                {selectedInvoice.currency} {(selectedInvoice.totalAmount || 0).toLocaleString()} (
                {formatINR(selectedInvoice.totalINR)})
              </strong>
            </div>

            {selectedInvoice.upiQrCode && (
              <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  Scan with any UPI App to Pay
                </p>
                <img
                  src={selectedInvoice.upiQrCode}
                  alt="UPI QR Code"
                  style={{ width: '160px', height: '160px', borderRadius: '8px', background: '#fff', padding: '6px' }}
                />
              </div>
            )}

            <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" className="btn-outline" onClick={() => window.print()}>
                🖨️ Print
              </button>
              <button type="button" className="btn-gradient" onClick={() => setSelectedInvoice(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

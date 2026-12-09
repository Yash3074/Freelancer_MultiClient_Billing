import { useState, useMemo } from 'react';
import { invoiceApi } from '../services/api.js';
import { useAppData } from '../context/AppDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { calculateGST, convertToINR } from '../utils/taxEngine.js';
import { formatINR, todayISODate } from '../utils/formatters.js';

export default function CreateInvoicePage({ onCreated }) {
  const { clients, loadInvoices } = useAppData();
  const toast = useToast();

  const [clientId, setClientId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(todayISODate());
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('Thank you for your business.');
  const [status, setStatus] = useState('Unpaid');
  const [amountPaid, setAmountPaid] = useState('');
  const [items, setItems] = useState([{ description: '', quantity: 1, rate: 0 }]);
  const [submitting, setSubmitting] = useState(false);

  const selectedClient = useMemo(
    () => clients.find((c) => (c._id || c.id) === clientId) || null,
    [clients, clientId]
  );

  const currency = selectedClient?.currency || 'INR';
  const isInternational = selectedClient ? selectedClient.country !== 'India' : false;

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0),
      0
    );
    const gst = calculateGST(subtotal, isInternational);
    const totalAmount = subtotal + gst.gstAmount;
    const totalINR = convertToINR(totalAmount, currency);
    return { subtotal, gst, totalAmount, totalINR };
  }, [items, isInternational, currency]);

  const handleItemChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { description: '', quantity: 1, rate: 0 }]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientId) {
      toast.error('Please select a client.');
      return;
    }

    const validItems = items
      .filter((i) => i.description.trim() && Number(i.rate) > 0)
      .map((i) => ({
        description: i.description.trim(),
        quantity: Number(i.quantity) || 1,
        rate: Number(i.rate),
      }));

    if (validItems.length === 0) {
      toast.error('Add at least one line item with a description and rate.');
      return;
    }

    setSubmitting(true);
    try {
      await invoiceApi.create({
        clientId,
        items: validItems,
        invoiceDate,
        dueDate,
        notes,
        status,
        amountPaid:
          status === 'Fully Paid'
            ? totals.totalAmount
            : status === 'Partially Paid'
            ? Number(amountPaid) || 0
            : 0,
      });

      await loadInvoices();
      toast.success('Invoice created & synced to cloud!');
      setItems([{ description: '', quantity: 1, rate: 0 }]);
      setAmountPaid('');
      setStatus('Unpaid');
      onCreated?.();
    } catch (err) {
      toast.error(err.message || 'Failed to create invoice.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="tab-content active">
      <header className="page-header">
        <div>
          <h2>Create Tax Invoice</h2>
          <p className="page-desc">
            Multi-currency billing with automatic 0% Export GST vs. 18% Domestic GST
          </p>
        </div>
      </header>

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label htmlFor="invoiceClientSelect">Select Client</label>
            <select
              id="invoiceClientSelect"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              required
            >
              <option value="">-- Select Client --</option>
              {clients.map((c) => {
                const cid = c._id || c.id;
                return (
                  <option key={cid} value={cid}>
                    {c.name} ({c.currency} · {c.country})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="invDate">Invoice Date</label>
            <input
              id="invDate"
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="invDueDate">Due Date</label>
            <input
              id="invDueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="invStatus">Payment Status</label>
            <select
              id="invStatus"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Unpaid">Unpaid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Fully Paid">Fully Paid</option>
            </select>
          </div>
        </div>

        {status === 'Partially Paid' && (
          <div className="form-group" style={{ maxWidth: '280px', marginTop: '0.5rem' }}>
            <label htmlFor="invPartialPaid">Amount Already Received ({currency})</label>
            <input
              id="invPartialPaid"
              type="number"
              min={0}
              step="0.01"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              placeholder="0.00"
            />
          </div>
        )}

        <div style={{ marginTop: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h4>Line Items ({currency})</h4>
            <button type="button" className="btn-outline" onClick={addItem}>
              + Add Line Item
            </button>
          </div>

          {items.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 100px 140px auto',
                gap: '0.75rem',
                marginBottom: '0.75rem',
                alignItems: 'center',
              }}
            >
              <input
                type="text"
                placeholder="Service description (e.g., Full-Stack React Sprint)"
                value={item.description}
                onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                required
              />
              <input
                type="number"
                min={1}
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                required
              />
              <input
                type="number"
                min={0}
                step="0.01"
                placeholder={`Rate (${currency})`}
                value={item.rate}
                onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                required
              />
              <button
                type="button"
                className="btn-delete"
                onClick={() => removeItem(idx)}
                disabled={items.length === 1}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="form-group" style={{ marginTop: '1rem' }}>
          <label htmlFor="invNotes">Invoice Notes / Payment Terms</label>
          <textarea
            id="invNotes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* LIVE SUMMARY */}
        <div
          style={{
            marginTop: '1.25rem',
            padding: '1rem 1.25rem',
            borderRadius: '12px',
            background: 'rgba(99, 102, 241, 0.08)',
            border: '1px solid rgba(99, 102, 241, 0.25)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <div>
              <strong>Subtotal:</strong> {currency} {totals.subtotal.toLocaleString()}
            </div>
            <div>
              <strong>{totals.gst.label}:</strong> {currency} {totals.gst.gstAmount.toLocaleString()}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
              Total: {currency} {totals.totalAmount.toLocaleString()}
            </div>
            <div style={{ color: 'var(--accent-cyan)', fontSize: '0.9rem' }}>
              INR Equivalent: {formatINR(totals.totalINR)}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-gradient" disabled={submitting}>
            {submitting ? 'Generating Invoice...' : 'Generate & Save Invoice →'}
          </button>
        </div>
      </form>
    </section>
  );
}

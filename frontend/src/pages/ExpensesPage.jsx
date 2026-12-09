import { useState, useMemo } from 'react';
import { expenseApi, aiApi } from '../services/api.js';
import { useAppData } from '../context/AppDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  EXPENSE_CATEGORIES,
  formatINR,
  getCategoryIcon,
  todayISODate,
} from '../utils/formatters.js';

export default function ExpensesPage() {
  const { expenses, loadExpenses } = useAppData();
  const toast = useToast();

  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Software & Subscriptions');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISODate());
  const [notes, setNotes] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [filterCat, setFilterCat] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const filteredExpenses = useMemo(() => {
    if (!filterCat) return expenses;
    return expenses.filter((e) => e.category === filterCat);
  }, [expenses, filterCat]);

  const totalFiltered = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [filteredExpenses]
  );

  const handleAiCategorize = async () => {
    if (!description.trim()) {
      toast.info('Please enter a description first to auto-categorize.');
      return;
    }
    setAiThinking(true);
    try {
      const res = await aiApi.categorizeExpense(description.trim());
      if (res.suggestedCategory && res.suggestedCategory !== 'Other') {
        setCategory(res.suggestedCategory);
        toast.success(
          `AI classified as "${res.suggestedCategory}" (${res.confidenceScore} confidence)`
        );
      } else {
        toast.info(res.explanation || 'General expense detected.');
      }
    } catch {
      toast.error('AI Categorizer failed.');
    } finally {
      setAiThinking(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount) || 0;
    if (numericAmount <= 0) {
      toast.error('Please enter a valid expense amount.');
      return;
    }

    const formData = new FormData();
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('amount', numericAmount);
    formData.append('date', date || todayISODate());
    formData.append('notes', notes.trim());
    if (receiptFile) {
      formData.append('receipt', receiptFile);
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await expenseApi.update(editingId, formData);
        toast.success('Expense updated!');
      } else {
        await expenseApi.create(formData);
        toast.success('Expense saved with receipt!');
      }
      setEditingId(null);
      setDescription('');
      setAmount('');
      setNotes('');
      setReceiptFile(null);
      setDate(todayISODate());
      await loadExpenses();
    } catch (err) {
      toast.error(err.message || 'Failed to save expense.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (exp) => {
    setEditingId(exp._id || exp.id);
    setDescription(exp.description || '');
    setCategory(exp.category || 'Other');
    setAmount(String(exp.amount || ''));
    setDate(exp.date ? new Date(exp.date).toISOString().split('T')[0] : todayISODate());
    setNotes(exp.notes || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense record?')) return;
    try {
      await expenseApi.delete(id);
      await loadExpenses();
      toast.success('Expense deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete expense.');
    }
  };

  return (
    <section className="tab-content active">
      <header className="page-header">
        <div>
          <h2>Expenses &amp; Bills</h2>
          <p className="page-desc">
            Track deductible business expenses with AI NLP categorization &amp; receipt vault
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
            <option value="">All Categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.icon} {c.key}
              </option>
            ))}
          </select>
          <span className="badge badge-partial">Total: {formatINR(totalFiltered)}</span>
        </div>
      </header>

      <form className="card" onSubmit={handleSubmit} style={{ marginBottom: '1.5rem' }}>
        <h3 className="card-heading">
          {editingId ? 'Edit Business Expense' : 'Add Business Expense'}
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
          }}
        >
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="expenseDescription">Description *</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <input
                id="expenseDescription"
                type="text"
                required
                placeholder="e.g., Figma Pro subscription"
                style={{ flex: '1 1 240px' }}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <button
                type="button"
                className="btn-outline"
                style={{ whiteSpace: 'nowrap' }}
                onClick={handleAiCategorize}
                disabled={aiThinking}
              >
                {aiThinking ? '⏳ Thinking...' : '✨ AI Auto-Categorize'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="expenseCategory">Category</label>
            <select
              id="expenseCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.icon} {cat.key}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="expenseAmount">Amount (INR) *</label>
            <input
              id="expenseAmount"
              type="number"
              min={1}
              step="0.01"
              required
              placeholder="1500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="expenseDate">Date</label>
            <input
              id="expenseDate"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="expenseReceipt">Receipt / Bill (Image or PDF)</label>
            <input
              id="expenseReceipt"
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="expenseNotes">Notes</label>
            <input
              id="expenseNotes"
              type="text"
              placeholder="Optional CA audit note"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
          <button type="submit" className="btn-gradient" disabled={submitting}>
            {submitting
              ? 'Saving...'
              : editingId
              ? 'Update Expense'
              : 'Save Expense & Receipt'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setEditingId(null);
                setDescription('');
                setAmount('');
                setNotes('');
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {filteredExpenses.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">🧾</div>
          <p>No expenses recorded yet. Add your first deductible business expense above.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.85rem' }}>
          {filteredExpenses.map((exp) => {
            const eid = exp._id || exp.id;
            const dateStr = exp.date ? new Date(exp.date).toLocaleDateString() : '—';
            return (
              <div key={eid} className="card">
                <div className="card-header">
                  <div>
                    <h3>
                      {getCategoryIcon(exp.category)} {exp.description}
                    </h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {exp.category} · {dateStr}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--accent-red)' }}>
                      {formatINR(exp.amount)}
                    </strong>
                    {exp.receiptUrl && (
                      <a
                        href={exp.receiptUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline"
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                      >
                        📎 Receipt
                      </a>
                    )}
                    <button type="button" className="btn-edit" onClick={() => handleEdit(exp)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => handleDelete(eid)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                {exp.notes && (
                  <p style={{ marginTop: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {exp.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

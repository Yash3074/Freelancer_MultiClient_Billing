import { useState, useEffect, useCallback } from 'react';
import { taxApi } from '../services/api.js';
import { useAppData } from '../context/AppDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { calculateAnnualIncomeTax, calculate44ADABenefits } from '../utils/taxEngine.js';
import { formatINR } from '../utils/formatters.js';

export default function DashboardPage() {
  const { invoices, expenses } = useAppData();
  const toast = useToast();
  const [cashPct, setCashPct] = useState(0);
  const [dashboardData, setDashboardData] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await taxApi.getDashboard(cashPct);
      setDashboardData(data);
    } catch {
      // Fallback to local calculation using taxEngine.js
      const grossRealizedINR = invoices.reduce(
        (sum, inv) => sum + Number(inv.amountPaidINR || 0),
        0
      );
      const regularTax = calculateAnnualIncomeTax(grossRealizedINR);
      const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
      const freelancerBenefits = calculate44ADABenefits(invoices, {
        cashReceiptPercentage: cashPct,
      });

      setDashboardData({
        metrics: {
          grossRealizedINR,
          totalExpenses,
          netBeforeTax: grossRealizedINR,
          realNetTakeHome: grossRealizedINR - regularTax.totalTaxLiability - totalExpenses,
        },
        regularTax,
        freelancerBenefits,
      });
    }
  }, [cashPct, invoices, expenses]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleExportCSV = () => {
    let csv = 'Type,ID/Number,Entity,Date,Amount,Currency,INR Value,Status\n';

    invoices.forEach((inv) => {
      const dateStr = inv.invoiceDate
        ? new Date(inv.invoiceDate).toISOString().split('T')[0]
        : '';
      csv += `Invoice,"${inv.invoiceNumber || inv._id || inv.id}","${
        inv.client?.name || 'N/A'
      }",${dateStr},${inv.totalAmount},${inv.currency},${inv.totalINR || 0},"${inv.status}"\n`;
    });

    expenses.forEach((exp) => {
      const dateStr = exp.date ? new Date(exp.date).toISOString().split('T')[0] : '';
      csv += `Expense,"${exp._id || exp.id}","${exp.category}",${dateStr},${exp.amount},INR,${
        exp.amount
      },Paid\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TaxPulse_Financial_Report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Financial Report CSV downloaded!');
  };

  const metrics = dashboardData?.metrics || {
    grossRealizedINR: 0,
    totalExpenses: 0,
    netBeforeTax: 0,
    realNetTakeHome: 0,
  };
  const regularTax = dashboardData?.regularTax || {
    totalTaxLiability: 0,
    rebate87A: 0,
    breakdown: [],
  };
  const benefits = dashboardData?.freelancerBenefits;

  return (
    <section className="tab-content active">
      <header className="page-header">
        <div>
          <h2>Financial Overview &amp; Tax Engine</h2>
          <p className="page-desc">
            FY 2026–27 · Realized income, expenses, and progressive slab breakdown
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn-outline"
            title="Download spreadsheet of all invoices and expenses"
            onClick={handleExportCSV}
          >
            📥 Export Report (CSV)
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card stat-gross">
          <div className="stat-icon">💰</div>
          <h4>Gross Realized Income</h4>
          <div className="value">{formatINR(metrics.grossRealizedINR)}</div>
          <span className="stat-note">Collected payments in INR</span>
        </div>

        <div className="stat-card stat-tax">
          <div className="stat-icon">🏛️</div>
          <h4>Est. Tax Liability</h4>
          <div className="value">{formatINR(regularTax.totalTaxLiability)}</div>
          <span className="stat-note">New Regime · Slab-based</span>
        </div>

        <div className="stat-card stat-net">
          <div className="stat-icon">✨</div>
          <h4>Net After Tax</h4>
          <div className="value">
            {formatINR(metrics.grossRealizedINR - regularTax.totalTaxLiability)}
          </div>
          <span className="stat-note">Take-home before expenses</span>
        </div>

        <div className="stat-card stat-expense">
          <div className="stat-icon">🧾</div>
          <h4>Business Expenses</h4>
          <div className="value">{formatINR(metrics.totalExpenses)}</div>
          <span className="stat-note">
            Real Net Take-Home: {formatINR(metrics.realNetTakeHome)}
          </span>
        </div>
      </div>

      {/* SECTION 44ADA PRESUMPTIVE TAX ENGINE */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <div>
            <h3 className="card-heading">Section 44ADA Presumptive Tax Optimizer</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              50% flat deduction on gross receipts for eligible Indian freelancers
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <label htmlFor="cashPctInput" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Cash Receipts (%):
            </label>
            <input
              id="cashPctInput"
              type="number"
              min={0}
              max={100}
              value={cashPct}
              onChange={(e) => setCashPct(Number(e.target.value) || 0)}
              style={{ width: '76px', padding: '0.35rem 0.5rem' }}
            />
            {benefits && benefits.grossReceipts > 0 && (
              <span className={`badge ${benefits.eligible44ADA ? 'badge-paid' : 'badge-unpaid'}`}>
                {benefits.eligible44ADA ? 'Eligible under Sec 44ADA' : 'Standard Tax Regime'}
              </span>
            )}
          </div>
        </div>

        {!benefits || benefits.grossReceipts === 0 ? (
          <div className="empty-state" style={{ padding: '1.5rem 0' }}>
            <p>Record paid invoices to unlock your Section 44ADA presumptive tax savings.</p>
          </div>
        ) : (
          <div>
            <div className="client-meta" style={{ marginTop: '0.75rem' }}>
              <span>
                <strong>Invoices:</strong> {invoices.length}
              </span>
              <span>
                <strong>Gross Receipts:</strong> {formatINR(benefits.grossReceipts)}
              </span>
              <span>
                <strong>44ADA Limit:</strong> {formatINR(benefits.receiptLimit)}
              </span>
              <span>
                <strong>Presumptive Income (50%):</strong> {formatINR(benefits.presumptiveIncome)}
              </span>
              <span>
                <strong>Tax Without 44ADA:</strong> {formatINR(benefits.taxWithout44ADA)}
              </span>
              <span>
                <strong>Tax With 44ADA:</strong> {formatINR(benefits.taxWith44ADA)}
              </span>
            </div>

            <div
              style={{
                marginTop: '1rem',
                padding: '0.9rem 1.1rem',
                borderRadius: '10px',
                background: 'rgba(52, 211, 153, 0.08)',
                border: '1px solid rgba(52, 211, 153, 0.25)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <span>{benefits.message}</span>
              <strong style={{ color: 'var(--accent-green)', fontSize: '1.1rem' }}>
                Estimated Savings: {formatINR(benefits.estimatedTaxSaving)}
              </strong>
            </div>
          </div>
        )}
      </div>

      {/* TAX SLAB BREAKDOWN */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <h3 className="card-heading">FY 2026–27 New Regime Slab Breakdown</h3>
          {regularTax.rebate87A > 0 && (
            <span className="badge badge-paid">Section 87A Rebate Applied</span>
          )}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '0.65rem' }}>Income Slab</th>
                <th style={{ textAlign: 'left', padding: '0.65rem' }}>Rate</th>
                <th style={{ textAlign: 'left', padding: '0.65rem' }}>Taxable Amount</th>
                <th style={{ textAlign: 'left', padding: '0.65rem' }}>Tax</th>
              </tr>
            </thead>
            <tbody>
              {regularTax.breakdown?.length > 0 ? (
                regularTax.breakdown.map((row, i) => (
                  <tr key={i}>
                    <td style={{ padding: '0.65rem' }}>{row.slab}</td>
                    <td style={{ padding: '0.65rem' }}>{row.rate}%</td>
                    <td style={{ padding: '0.65rem' }}>{formatINR(row.taxableAmount)}</td>
                    <td style={{ padding: '0.65rem' }}>{formatINR(row.tax)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                    No taxable income recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

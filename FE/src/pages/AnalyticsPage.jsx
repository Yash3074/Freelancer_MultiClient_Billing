import { useState, useMemo, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { useAppData } from '../context/AppDataContext.jsx';
import { formatCompactINR, getCategoryColor } from '../utils/formatters.js';

export default function AnalyticsPage() {
  const { invoices, expenses } = useAppData();
  const [timeframeMonths, setTimeframeMonths] = useState(12);

  const cashflowCanvasRef = useRef(null);
  const statusCanvasRef = useRef(null);
  const expenseCanvasRef = useRef(null);
  const clientCanvasRef = useRef(null);

  const filtered = useMemo(() => {
    if (timeframeMonths === 'all') {
      return { invoices, expenses };
    }
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth() - timeframeMonths + 1, 1);
    const cutoffKey = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-01`;

    return {
      invoices: invoices.filter((i) => (i.invoiceDate || '') >= cutoffKey),
      expenses: expenses.filter((e) => (e.date || '') >= cutoffKey),
    };
  }, [invoices, expenses, timeframeMonths]);

  const kpis = useMemo(() => {
    let totalBilled = 0;
    let totalCollected = 0;
    const currencies = new Set();

    filtered.invoices.forEach((inv) => {
      totalBilled += Number(inv.totalINR || 0);
      totalCollected += Number(inv.amountPaidINR || 0);
      if (inv.currency) currencies.add(inv.currency);
    });

    const totalExpenses = filtered.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const netProfit = totalCollected - totalExpenses;
    const realizationRate = totalBilled > 0 ? (totalCollected / totalBilled) * 100 : 0;
    const avgInvoice = filtered.invoices.length > 0 ? totalBilled / filtered.invoices.length : 0;
    const profitMargin = totalCollected > 0 ? (netProfit / totalCollected) * 100 : 0;

    return {
      totalBilled,
      totalCollected,
      totalExpenses,
      netProfit,
      realizationRate,
      avgInvoice,
      profitMargin,
      currencies: Array.from(currencies),
    };
  }, [filtered]);

  const clientLeaderboard = useMemo(() => {
    const map = {};
    filtered.invoices.forEach((inv) => {
      const name = inv.client?.name || 'Unknown Client';
      if (!map[name]) {
        map[name] = { name, billed: 0, collected: 0, count: 0 };
      }
      map[name].billed += Number(inv.totalINR || 0);
      map[name].collected += Number(inv.amountPaidINR || 0);
      map[name].count += 1;
    });
    return Object.values(map).sort((a, b) => b.collected - a.collected);
  }, [filtered.invoices]);

  useEffect(() => {
    const charts = [];

    // 1. Monthly Cashflow Bar Chart
    if (cashflowCanvasRef.current) {
      const monthMap = {};
      filtered.invoices.forEach((inv) => {
        const key = (inv.invoiceDate || '').slice(0, 7) || 'Unknown';
        if (!monthMap[key]) monthMap[key] = { rev: 0, exp: 0 };
        monthMap[key].rev += Number(inv.amountPaidINR || 0);
      });
      filtered.expenses.forEach((exp) => {
        const key = (exp.date || '').slice(0, 7) || 'Unknown';
        if (!monthMap[key]) monthMap[key] = { rev: 0, exp: 0 };
        monthMap[key].exp += Number(exp.amount || 0);
      });

      const labels = Object.keys(monthMap).sort();
      charts.push(
        new Chart(cashflowCanvasRef.current, {
          type: 'bar',
          data: {
            labels: labels.length ? labels : ['No Data'],
            datasets: [
              {
                label: 'Collected Revenue (INR)',
                data: labels.length ? labels.map((l) => monthMap[l].rev) : [0],
                backgroundColor: 'rgba(99, 102, 241, 0.75)',
                borderRadius: 6,
              },
              {
                label: 'Expenses (INR)',
                data: labels.length ? labels.map((l) => monthMap[l].exp) : [0],
                backgroundColor: 'rgba(251, 113, 133, 0.7)',
                borderRadius: 6,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: { legend: { labels: { color: '#94a3b8' } } },
            scales: {
              x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
              y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
            },
          },
        })
      );
    }

    // 2. Invoice Status Doughnut
    if (statusCanvasRef.current) {
      const counts = { 'Fully Paid': 0, 'Partially Paid': 0, Unpaid: 0, Overdue: 0 };
      filtered.invoices.forEach((inv) => {
        counts[inv.status] = (counts[inv.status] || 0) + 1;
      });
      charts.push(
        new Chart(statusCanvasRef.current, {
          type: 'doughnut',
          data: {
            labels: Object.keys(counts),
            datasets: [
              {
                data: Object.values(counts),
                backgroundColor: ['#34d399', '#fbbf24', '#fb7185'],
                borderWidth: 0,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } },
          },
        })
      );
    }

    // 3. Expense Categories Doughnut
    if (expenseCanvasRef.current) {
      const catMap = {};
      filtered.expenses.forEach((exp) => {
        const cat = exp.category || 'Other';
        catMap[cat] = (catMap[cat] || 0) + Number(exp.amount || 0);
      });
      const keys = Object.keys(catMap);
      charts.push(
        new Chart(expenseCanvasRef.current, {
          type: 'doughnut',
          data: {
            labels: keys.length ? keys : ['No Expenses'],
            datasets: [
              {
                data: keys.length ? keys.map((k) => catMap[k]) : [1],
                backgroundColor: keys.length ? keys.map(getCategoryColor) : ['#334155'],
                borderWidth: 0,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } },
          },
        })
      );
    }

    // 4. Top Clients Bar
    if (clientCanvasRef.current) {
      const top = clientLeaderboard.slice(0, 6);
      charts.push(
        new Chart(clientCanvasRef.current, {
          type: 'bar',
          data: {
            labels: top.length ? top.map((c) => c.name) : ['No Clients'],
            datasets: [
              {
                label: 'Collected (INR)',
                data: top.length ? top.map((c) => c.collected) : [0],
                backgroundColor: 'rgba(34, 211, 238, 0.75)',
                borderRadius: 6,
              },
            ],
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
              x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
              y: { ticks: { color: '#94a3b8' }, grid: { display: false } },
            },
          },
        })
      );
    }

    return () => {
      charts.forEach((c) => c.destroy());
    };
  }, [filtered, clientLeaderboard]);

  return (
    <section className="tab-content active">
      <header className="page-header">
        <div>
          <h2>Financial Analytics &amp; Cashflow</h2>
          <p className="page-desc">
            Realization rates, client concentration, and category breakdowns
          </p>
        </div>

        <div className="filter-pills" style={{ display: 'flex', gap: '0.5rem' }}>
          {[
            { label: '3M', value: 3 },
            { label: '6M', value: 6 },
            { label: '12M', value: 12 },
            { label: 'All Time', value: 'all' },
          ].map((pill) => (
            <button
              key={pill.label}
              type="button"
              className={`pill ${timeframeMonths === pill.value ? 'active' : ''}`}
              onClick={() => setTimeframeMonths(pill.value)}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <h4>Realization Rate</h4>
          <div className="value">{kpis.realizationRate.toFixed(1)}%</div>
          <span className="stat-note">
            {formatCompactINR(kpis.totalCollected)} of {formatCompactINR(kpis.totalBilled)}
          </span>
        </div>

        <div className="stat-card">
          <h4>Avg. Invoice Size</h4>
          <div className="value">{formatCompactINR(kpis.avgInvoice)}</div>
          <span className="stat-note">Across {filtered.invoices.length} invoices</span>
        </div>

        <div className="stat-card">
          <h4>Net Profit Margin</h4>
          <div className="value">
            {kpis.profitMargin >= 0 ? '+' : ''}
            {kpis.profitMargin.toFixed(1)}%
          </div>
          <span className="stat-note">Net cashflow: {formatCompactINR(kpis.netProfit)}</span>
        </div>

        <div className="stat-card">
          <h4>Active Currencies</h4>
          <div className="value">{kpis.currencies.length || 1}</div>
          <span className="stat-note">
            {kpis.currencies.length ? kpis.currencies.join(', ') : 'INR Domestic'}
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '1.25rem',
          marginTop: '1.5rem',
        }}
      >
        <div className="card">
          <h3 className="card-heading">Monthly Revenue vs. Expenses</h3>
          <canvas ref={cashflowCanvasRef}></canvas>
        </div>

        <div className="card">
          <h3 className="card-heading">Top Clients by Realized Revenue</h3>
          <canvas ref={clientCanvasRef}></canvas>
        </div>

        <div className="card">
          <h3 className="card-heading">Invoice Payment Status</h3>
          <div style={{ maxWidth: '280px', margin: '0 auto' }}>
            <canvas ref={statusCanvasRef}></canvas>
          </div>
        </div>

        <div className="card">
          <h3 className="card-heading">Expense Category Breakdown</h3>
          <div style={{ maxWidth: '280px', margin: '0 auto' }}>
            <canvas ref={expenseCanvasRef}></canvas>
          </div>
        </div>
      </div>
    </section>
  );
}

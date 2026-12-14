import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { api } from '../../api.js';

export default function Stats() {
  const { orders, reservations, events } = useApp();
  const [stats, setStats] = useState(null); // null = still loading
  const [error, setError] = useState('');

  // Ask the backend for the numbers: GET /api/admin/stats (admins only).
  // It runs again whenever orders or bookings change, so the numbers stay live.
  useEffect(() => {
    api('/admin/stats')
      .then((data) => {
        setStats(data);
        setError('');
      })
      .catch((err) => setError(err.message));
  }, [orders, reservations, events]);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return <div className="spinner-wrap"><div className="spinner" /> Loading stats...</div>;

  const perDay = Object.entries(stats.ordersPerDay); // [['2026-12-13', 3], ...]
  const topCount = stats.popularItems.length > 0 ? stats.popularItems[0].quantity : 1;

  return (
    <div className="stack">
      <div className="stat-grid">
        <div className="stat accent"><span>Total orders</span><strong>{stats.totalOrders}</strong></div>
        <div className="stat"><span>Revenue</span><strong>${stats.revenue.toFixed(2)}</strong></div>
        <div className="stat"><span>Pending orders</span><strong>{stats.pendingOrders}</strong></div>
        <div className="stat"><span>Pending bookings</span><strong>{stats.pendingReservations + stats.pendingEvents}</strong></div>
        <div className="stat"><span>Customers</span><strong>{stats.customers}</strong></div>
        <div className="stat"><span>Menu items</span><strong>{stats.menuItems}</strong></div>
      </div>

      <div className="two-col">
        <div className="card">
          <h2>📅 Orders per day</h2>
          {perDay.length === 0 && <p className="muted">No orders yet.</p>}
          <ul className="order-items">
            {perDay.map(([date, count]) => (
              <li key={date}>
                <span>{date}</span>
                <span>{count} {count === 1 ? 'order' : 'orders'}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2>🔥 Popular dishes</h2>
          {stats.popularItems.length === 0 && <p className="muted">No dishes sold yet.</p>}
          <div className="bar-chart">
            {stats.popularItems.map((item) => (
              <div key={item.name} className="bar-row">
                <span className="bar-label">{item.name}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: (item.quantity / topCount) * 100 + '%' }} />
                </div>
                <span className="bar-value">{item.quantity} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
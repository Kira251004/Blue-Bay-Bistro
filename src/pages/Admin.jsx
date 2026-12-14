import { useState } from 'react';
import { useApp, useAutoRefresh } from '../context/AppContext.jsx';
import MenuManager from '../components/admin/MenuManager.jsx';
import OrdersManager from '../components/admin/OrdersManager.jsx';
import ReservationsManager from '../components/admin/ReservationsManager.jsx';
import Stats from '../components/admin/Stats.jsx';

const TABS = ['Menu', 'Orders', 'Reservations', 'Stats'];

export default function Admin() {
  const { orders, reservations, events } = useApp();
  const [tab, setTab] = useState('Menu'); // which tab is open

  // Reload from the database every 5 seconds: new orders and bookings appear live
  useAutoRefresh(5);

  // Little counters on the tabs, so the admin sees what needs attention
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const pendingBookings =
    reservations.filter((r) => r.status === 'Pending').length + events.filter((e) => e.status === 'Pending').length;
  const counts = { Orders: pendingOrders, Reservations: pendingBookings };

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <span className="live-dot">● Live</span>
      </div>

      <div className="category-tabs">
        {TABS.map((t) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t} {counts[t] > 0 && <span className="cart-count">{counts[t]}</span>}
          </button>
        ))}
      </div>

      {/* Conditional rendering: only show the tool for the chosen tab */}
      {tab === 'Menu' && <MenuManager />}
      {tab === 'Orders' && <OrdersManager />}
      {tab === 'Reservations' && <ReservationsManager />}
      {tab === 'Stats' && <Stats />}
    </div>
  );
}
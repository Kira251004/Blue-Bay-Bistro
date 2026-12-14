import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';

const STATUSES = ['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];

export default function OrdersManager() {
  // Admins get ALL orders from the backend (customers only get their own)
  const { orders, updateOrderStatus } = useApp();
  const [error, setError] = useState('');

  async function handleStatus(id, status) {
    try {
      await updateOrderStatus(id, status); // PATCH /api/orders/:id/status
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  if (orders.length === 0) {
    return <p className="muted">No orders yet. New orders appear here automatically.</p>;
  }

  return (
    <div className="stack">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid orders-grid">
        {orders.map((order) => (
          <div key={order._id} className={'card order-card status-' + order.status.toLowerCase()}>
            <div className="order-head">
              <div>
                {/* "customer" comes from populate() in the backend: { name, email } */}
                <h3>Order #{order._id.slice(-6).toUpperCase()} · {order.customer?.name || 'Customer'}</h3>
                <span className="muted small">
                  {new Date(order.createdAt).toLocaleString()} · {order.orderType}
                  {order.orderType === 'Delivery' && ' to ' + order.address}
                </span>
              </div>
              <span className={'badge badge-' + order.status.toLowerCase()}>{order.status}</span>
            </div>

            <ul className="order-items">
              {order.items.map((item) => (
                <li key={item.menuItem}>
                  <span>{item.qty} × {item.name}</span>
                  <span>${(item.price * item.qty).toFixed(2)}</span>
                </li>
              ))}
            </ul>

            <div className="order-foot">
              <strong>Total ${order.total.toFixed(2)}</strong>
              {/* Changing the dropdown saves the new status in the database */}
              <select value={order.status} onChange={(e) => handleStatus(order._id, e.target.value)} style={{ width: 'auto' }}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
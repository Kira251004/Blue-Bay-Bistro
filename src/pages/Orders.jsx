import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp, useAutoRefresh } from '../context/AppContext.jsx';

const STEPS = ['Pending', 'Preparing', 'Ready', 'Delivered'];

export default function Orders() {
  // The backend only sends THIS customer's orders, so no filtering is needed here
  const { orders, cancelOrder } = useApp();
  const location = useLocation(); // info about this page, including "state" sent by navigate()
  const [error, setError] = useState('');

  // Reload every 5 seconds, so status changes made by the admin show up live
  useAutoRefresh(5);

  async function handleCancel(id) {
    try {
      await cancelOrder(id); // PATCH /api/orders/:id/cancel
      setError('');
    } catch (err) {
      setError(err.message); // e.g. "Only pending orders can be cancelled"
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>My Orders</h1>
        <span className="live-dot">● Live</span>
      </div>

      {location.state?.justOrdered && (
        <div className="alert alert-success">✅ Order placed! We'll start preparing it soon.</div>
      )}
      {error && <div className="alert alert-error">{error}</div>}

      {orders.length === 0 && <p className="muted">You have no orders yet.</p>}

      <div className="stack">
        {orders.map((order) => (
          <div key={order._id} className="card order-card">
            <div className="order-head">
              <div>
                {/* MongoDB ids are long, so we show the last 6 characters */}
                <h3>Order #{order._id.slice(-6).toUpperCase()}</h3>
                <span className="muted">
                  {new Date(order.createdAt).toLocaleString()} · {order.orderType}
                  {order.orderType === 'Delivery' && ' to ' + order.address}
                </span>
              </div>
              <span className={'badge badge-' + order.status.toLowerCase()}>{order.status}</span>
            </div>

            {/* Progress bar: steps up to the current status are "done" */}
            {order.status !== 'Cancelled' && (
              <ol className="tracker">
                {STEPS.map((step, index) => (
                  <li key={step} className={index <= STEPS.indexOf(order.status) ? 'done' : ''}>
                    <span className="dot">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            )}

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
              {/* Customers can only cancel while the kitchen hasn't started */}
              {order.status === 'Pending' && (
                <button className="btn btn-small btn-danger" onClick={() => handleCancel(order._id)}>
                  Cancel order
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
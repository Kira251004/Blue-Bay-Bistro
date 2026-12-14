import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';

export default function ReservationsManager() {
  const { reservations, events, updateReservationStatus, updateEventStatus } = useApp();
  const [error, setError] = useState('');

  // One helper for every button: runs the update and shows any error from the backend
  async function change(updateFunction, id, status) {
    try {
      await updateFunction(id, status);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="stack">
      {error && <div className="alert alert-error">{error}</div>}

      {/* ---------- Table reservations ---------- */}
      <div className="table-wrap card">
        <h2 style={{ padding: '1rem 1rem 0.5rem' }}>🍽️ Table reservations</h2>
        {reservations.length === 0 ? (
          <p className="muted" style={{ padding: '0 1rem 1rem' }}>No reservations yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Date & time</th>
                <th>Table</th>
                <th>Guests</th>
                <th>Occasion</th>
                <th>Requests</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r._id}>
                  <td>{r.customer?.name || 'Customer'}</td>
                  <td>{r.date} at {r.time}</td>
                  <td>{r.tableNumber}</td>
                  <td>{r.guests}</td>
                  <td>{r.reservationType}</td>
                  <td>{r.notes || '—'}</td>
                  <td><span className={'badge badge-' + r.status.toLowerCase()}>{r.status}</span></td>
                  <td>
                    <div className="row-actions">
                      {r.status === 'Pending' && (
                        <button className="btn btn-small" onClick={() => change(updateReservationStatus, r._id, 'Confirmed')}>Confirm</button>
                      )}
                      {r.status !== 'Cancelled' && (
                        <button className="btn btn-small btn-danger" onClick={() => change(updateReservationStatus, r._id, 'Cancelled')}>Cancel</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ---------- Private events ---------- */}
      <div className="table-wrap card">
        <h2 style={{ padding: '1rem 1rem 0.5rem' }}>🎉 Private events</h2>
        {events.length === 0 ? (
          <p className="muted" style={{ padding: '0 1rem 1rem' }}>No event requests yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Event</th>
                <th>Date & time</th>
                <th>Guests</th>
                <th>Menu</th>
                <th>Requests</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td>{ev.customer?.name || 'Customer'}</td>
                  <td>{ev.eventType}</td>
                  <td>{ev.date} at {ev.time}</td>
                  <td>{ev.guests}</td>
                  {/* menuSelection comes from populate(): [{ name, price }, ...] */}
                  <td>{ev.menuSelection.map((d) => d.name).join(', ') || '—'}</td>
                  <td>{ev.requirements || '—'}</td>
                  <td><span className={'badge badge-' + ev.status.toLowerCase()}>{ev.status}</span></td>
                  <td>
                    <div className="row-actions">
                      {ev.status === 'Pending' && (
                        <button className="btn btn-small" onClick={() => change(updateEventStatus, ev._id, 'Approved')}>Approve</button>
                      )}
                      {ev.status !== 'Cancelled' && (
                        <button className="btn btn-small btn-danger" onClick={() => change(updateEventStatus, ev._id, 'Cancelled')}>Cancel</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
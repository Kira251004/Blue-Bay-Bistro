import { useState } from 'react';
import { useApp, useAutoRefresh } from '../context/AppContext.jsx';

const TIMES = ['11:00', '12:00', '13:00', '17:00', '18:00', '19:00', '20:00'];
const OCCASIONS = ['Standard', 'Birthday', 'Anniversary', 'Business'];
const EMPTY_FORM = { type: 'Table', occasion: 'Standard', date: '', time: '18:00', guests: 2, notes: '' };

export default function Reservations() {
  const { menu, reservations, events, addReservation, addEvent, cancelReservation, cancelEvent } = useApp();
  const [form, setForm] = useState(EMPTY_FORM); // ONE state object for the whole form
  const [dishes, setDishes] = useState([]); // ids of the dishes picked for an event
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  // Reload every 5 seconds, so the admin's approvals show up live
  useAutoRefresh(5);

  const today = new Date().toLocaleDateString('en-CA'); // "YYYY-MM-DD"
  const isEvent = form.type !== 'Table';

  // One change handler for every input. It uses the input's "name"
  // to know which field to update, e.g. name="date" updates form.date
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Click a dish to add it to the event menu, click again to remove it
  function toggleDish(id) {
    setDishes(dishes.includes(id) ? dishes.filter((d) => d !== id) : [...dishes, id]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Quick check here. The real rules (Mondays, past dates, double booking,
    // 5 tables per time, one event per day) are checked by the backend.
    if (form.date === '') {
      setError('Please choose a date.');
      return;
    }

    setBusy(true);
    try {
      let message;
      if (isEvent) {
        // POST /api/events
        message = await addEvent({
          eventType: form.type, date: form.date, time: form.time, guests: Number(form.guests),
          requirements: form.notes, menuSelection: dishes,
        });
      } else {
        // POST /api/reservations
        message = await addReservation({
          date: form.date, time: form.time, guests: Number(form.guests),
          reservationType: form.occasion, notes: form.notes,
        });
      }
      setSuccess('✅ ' + message); // confirmation message from the backend
      setForm(EMPTY_FORM);
      setDishes([]);
    } catch (err) {
      setError(err.message); // e.g. "Sorry, all tables are booked at that time"
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel(cancelFunction, id) {
    try {
      await cancelFunction(id);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Reservations</h1>
        <p className="muted">Open Tuesday–Sunday · Closed Mondays</p>
      </div>

      <div className="two-col">
        {/* Left: booking form */}
        <div className="card">
          <h2>Book a table or event</h2>
          <form className="form" onSubmit={handleSubmit}>
            <label>
              What are you booking?
              <select name="type" value={form.type} onChange={handleChange}>
                <option value="Table">Table</option>
                <option value="Birthday party">Birthday party (event room)</option>
                <option value="Corporate event">Corporate event (event room)</option>
              </select>
            </label>

            {!isEvent && (
              <label>
                Occasion
                <select name="occasion" value={form.occasion} onChange={handleChange}>
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </label>
            )}

            <div className="form-row">
              <label>
                Date
                <input type="date" name="date" min={today} value={form.date} onChange={handleChange} />
              </label>
              <label>
                Time
                <select name="time" value={form.time} onChange={handleChange}>
                  {TIMES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Number of guests
              <input type="number" name="guests" value={form.guests} onChange={handleChange} />
              <span className="muted small">Tables: 1–10 guests · Events: 10–50 guests</span>
            </label>

            {/* Events can include a menu selection */}
            {isEvent && (
              <div className="menu-picker">
                <h4>Choose dishes for your event (optional)</h4>
                <div className="chips">
                  {menu.filter((m) => m.available).map((m) => (
                    <button
                      type="button"
                      key={m._id}
                      className={dishes.includes(m._id) ? 'chip active' : 'chip'}
                      onClick={() => toggleDish(m._id)}
                    >
                      {m.emoji} {m.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label>
              Special requests
              <textarea name="notes" rows="2" value={form.notes} onChange={handleChange} placeholder="Window seat, cake, projector..." />
            </label>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <button className="btn btn-large" disabled={busy}>{busy ? 'Booking...' : 'Book now'}</button>
          </form>
        </div>

        {/* Right: my bookings, loaded from the database */}
        <div className="card">
          <h2>My table reservations</h2>
          {reservations.length === 0 && <p className="muted">No reservations yet.</p>}
          <ul className="booking-list">
            {reservations.map((r) => (
              <li key={r._id}>
                <div>
                  <strong>{r.date} at {r.time} · Table {r.tableNumber}</strong>
                  <span className="muted">{r.guests} guests · {r.reservationType}{r.notes && ' · ' + r.notes}</span>
                </div>
                <div className="booking-actions">
                  <span className={'badge badge-' + r.status.toLowerCase()}>{r.status}</span>
                  {r.status !== 'Cancelled' && (
                    <button className="btn btn-small btn-danger" onClick={() => handleCancel(cancelReservation, r._id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <h2 style={{ marginTop: '1.25rem' }}>My private events</h2>
          {events.length === 0 && <p className="muted">No events yet.</p>}
          <ul className="booking-list">
            {events.map((ev) => (
              <li key={ev._id}>
                <div>
                  <strong>{ev.eventType} · {ev.date} at {ev.time}</strong>
                  <span className="muted">
                    {ev.guests} guests · {ev.menuSelection.length} dishes chosen{ev.requirements && ' · ' + ev.requirements}
                  </span>
                </div>
                <div className="booking-actions">
                  <span className={'badge badge-' + ev.status.toLowerCase()}>{ev.status}</span>
                  {ev.status !== 'Cancelled' && (
                    <button className="btn btn-small btn-danger" onClick={() => handleCancel(cancelEvent, ev._id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AppContext = createContext();

export function AppProvider({ children }) {
  // ---------- SHARED STATE ----------
  const [user, setUser] = useState(null); // null = nobody is logged in
  const [checkingLogin, setCheckingLogin] = useState(true); // true while we check the saved token
  const [serverError, setServerError] = useState(''); // shown if the backend can't be reached
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]); // the cart stays in React until the order is placed
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [events, setEvents] = useState([]);

  // ---------- LOAD DATA FROM THE DATABASE ----------
  // Gets the menu, plus the user's orders and bookings (admins get everyone's).
  // useCallback keeps the same function between renders, so timers can use it safely.
  const refresh = useCallback(async () => {
    try {
      setMenu(await api('/menu'));
      if (localStorage.getItem('token')) {
        const [myOrders, myReservations, myEvents] = await Promise.all([
          api('/orders'),
          api('/reservations'),
          api('/events'),
        ]);
        setOrders(myOrders);
        setReservations(myReservations);
        setEvents(myEvents);
      }
      setServerError('');
    } catch (err) {
      setServerError(err.message);
    }
  }, []);

  // Runs ONCE when the app opens
  useEffect(() => {
    async function start() {
      // SESSION: if a token was saved earlier, ask the backend who it belongs to
      if (localStorage.getItem('token')) {
        try {
          setUser(await api('/auth/me')); // token still valid: stay logged in
        } catch {
          localStorage.removeItem('token'); // expired or invalid: log in again
        }
      }
      await refresh();
      setCheckingLogin(false);
    }
    start();
  }, [refresh]);

  // ---------- LOGIN / REGISTER / LOGOUT ----------
  async function login(email, password) {
    const data = await api('/auth/login', 'POST', { email, password });
    localStorage.setItem('token', data.token); // remember the session (valid 1 day)
    setUser(data.user);
    await refresh(); // load this user's orders and bookings
    return data.user;
  }

  async function register(name, email, password) {
    const data = await api('/auth/register', 'POST', { name, email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    await refresh();
    return data.user;
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
    setCart([]);
    setOrders([]);
    setReservations([]);
    setEvents([]);
  }

  // ---------- CART (only in React, not saved yet) ----------
  function addToCart(item) {
    const inCart = cart.find((c) => c._id === item._id);
    if (inCart) {
      setCart(cart.map((c) => (c._id === item._id ? { ...c, qty: c.qty + 1 } : c)));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  }

  function changeQty(id, amount) {
    const updated = cart.map((c) => (c._id === id ? { ...c, qty: c.qty + amount } : c));
    setCart(updated.filter((c) => c.qty > 0)); // quantity 0 = remove it
  }

  function removeFromCart(id) {
    setCart(cart.filter((c) => c._id !== id));
  }

  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);
  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  // ---------- ORDERS ----------
  async function placeOrder(orderType, address) {
    // We only send dish ids and quantities. The backend works out the real prices.
    const items = cart.map((c) => ({ menuItem: c._id, qty: c.qty }));
    const order = await api('/orders', 'POST', { orderType, address, items });
    setOrders([order, ...orders]); // newest first
    setCart([]);
    return order;
  }

  async function cancelOrder(id) {
    const updated = await api(`/orders/${id}/cancel`, 'PATCH');
    setOrders(orders.map((o) => (o._id === id ? { ...o, status: updated.status } : o)));
  }

  async function updateOrderStatus(id, status) {
    // Admin only
    const updated = await api(`/orders/${id}/status`, 'PATCH', { status });
    setOrders(orders.map((o) => (o._id === id ? { ...o, status: updated.status } : o)));
  }

  // ---------- TABLE RESERVATIONS ----------
  async function addReservation(details) {
    const data = await api('/reservations', 'POST', details);
    setReservations([...reservations, data.reservation]);
    return data.message; // e.g. "Booked! Table 2 on 2026-12-15 at 18:00"
  }

  async function cancelReservation(id) {
    const updated = await api(`/reservations/${id}/cancel`, 'PATCH');
    setReservations(reservations.map((r) => (r._id === id ? { ...r, status: updated.status } : r)));
  }

  async function updateReservationStatus(id, status) {
    // Admin only: Confirmed or Cancelled
    const updated = await api(`/reservations/${id}/status`, 'PATCH', { status });
    setReservations(reservations.map((r) => (r._id === id ? { ...r, status: updated.status } : r)));
  }

  // ---------- PRIVATE EVENTS ----------
  async function addEvent(details) {
    const data = await api('/events', 'POST', details);
    setEvents([...events, data.event]);
    return data.message;
  }

  async function cancelEvent(id) {
    const updated = await api(`/events/${id}/cancel`, 'PATCH');
    setEvents(events.map((e) => (e._id === id ? { ...e, status: updated.status } : e)));
  }

  async function updateEventStatus(id, status) {
    // Admin only: Approved or Cancelled
    const updated = await api(`/events/${id}/status`, 'PATCH', { status });
    setEvents(events.map((e) => (e._id === id ? { ...e, status: updated.status } : e)));
  }

  // ---------- MENU (admin) ----------
  async function addDish(dish) {
    const created = await api('/menu', 'POST', dish);
    setMenu([...menu, created]);
  }

  async function updateDish(id, changes) {
    const updated = await api(`/menu/${id}`, 'PUT', changes);
    setMenu(menu.map((m) => (m._id === id ? updated : m)));
  }

  async function deleteDish(id) {
    await api(`/menu/${id}`, 'DELETE');
    setMenu(menu.filter((m) => m._id !== id));
  }

  // Everything inside "value" is shared with every component under the Provider
  const value = {
    user, checkingLogin, serverError, login, register, logout, refresh,
    menu, addDish, updateDish, deleteDish,
    cart, addToCart, changeQty, removeFromCart, cartCount, cartTotal,
    orders, placeOrder, cancelOrder, updateOrderStatus,
    reservations, addReservation, cancelReservation, updateReservationStatus,
    events, addEvent, cancelEvent, updateEventStatus,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Custom hook: any component can write  const { cart } = useApp();
export function useApp() {
  return useContext(AppContext);
}

// Custom hook: reloads the data every few seconds while a page is open (live updates)
export function useAutoRefresh(seconds = 5) {
  const { refresh } = useApp();
  useEffect(() => {
    const timer = setInterval(refresh, seconds * 1000);
    return () => clearInterval(timer); // stop the timer when we leave the page
  }, [refresh, seconds]);
}
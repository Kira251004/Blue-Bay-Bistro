# Blue Bay Bistro: Smart Restaurant Management System

A full-stack restaurant web app for SODV2201 (Final Project).
Customers browse the menu, order food, book tables and private events, and chat with an AI assistant.
Admins manage the menu, orders, reservations and events, and see live statistics.

- **Frontend:** React 19 + Vite + React Router (this folder)
- **Backend:** Node.js + Express 5 REST API (the `server` folder, see `server/README.md`)
- **Database:** MongoDB Atlas with Mongoose
- **Security:** JWT login, hashed passwords (bcrypt), role-based access (customer / admin)

## How to run

You need **two terminals**: one for the backend and one for the frontend.

**1. Backend** (first time: create `server/.env` from `server/.env.example`)
```bash
cd server
npm install
npm run seed     # fresh data: 1 admin, 1 customer, 12 dishes
npm run dev      # API on http://localhost:5000/api
```

**2. Frontend** (in the main project folder)
```bash
npm install
npm run dev      # website on http://localhost:5173
```

## Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@srms.com | admin123 |
| Customer | alex@srms.com | alex123 |

New customers can also sign up on the login page.

## Features

**Customer**
- Menu loaded from the database, with search and filters (category, diet, price)
- Cart, then orders for Pickup or Delivery (the server calculates the real price)
- My Orders with a live status tracker (updates every 5 seconds) and cancel while Pending
- Table reservations (date, time, guests, occasion) and private events (with a menu selection)
- Backend rules shown as clear messages: closed Mondays, no past dates, 5 tables per time slot, no double booking, one event per day
- Stays logged in after a page refresh (session with a JWT token, valid 1 day)

**Admin**
- Menu management: add, edit, delete dishes, and mark them in stock / sold out
- Orders: see every order with the customer's name, change status (Pending → Preparing → Ready → Delivered)
- Reservations and events: confirm, approve or cancel
- Live stats: total orders, revenue, pending items, orders per day, popular dishes
- The dashboard refreshes from the database every 5 seconds

**AI assistant (simulated AI + real data)**
- Answers the sample questions from the dataset in `src/data/aiData.js`
- Uses live database data for today's special, vegetarian and gluten-free dishes, and "What did I order last time?"

## How the frontend talks to the backend

```
React component  →  AppContext function  →  api.js (fetch + token)  →  Express API  →  MongoDB
      ↑                                                                                  │
      └──────────────  setState(...) updates the screen  ←──────  JSON response  ←───────┘
```

- `src/api.js`: one helper for every request. It adds `Authorization: Bearer <token>` and turns backend errors into messages.
- `src/context/AppContext.jsx`: the shared state (user, menu, cart, orders, reservations, events) and the functions that call the API. Components use it with `useApp()`.
- **Session:** the token is saved in `localStorage` after login. When the app opens, it calls `GET /api/auth/me` to stay logged in.
- **Live updates:** `useAutoRefresh(5)` reloads the data every 5 seconds on the Orders, Reservations and Admin pages.
- **Role-based pages:** `/orders` and `/reservations` need a login, `/admin` needs the admin role (and the backend checks it again).

## Project structure

```
src/
├── api.js                     talks to the backend
├── context/AppContext.jsx     shared state + API functions
├── pages/                     Home, Menu, Cart, Orders, Reservations, Login, Admin
├── components/                Navbar, MenuCard, ChatBot
├── components/admin/          MenuManager, OrdersManager, ReservationsManager, Stats
└── data/aiData.js             simulated AI dataset
server/                        Express API (models, controllers, routes, middleware)
```
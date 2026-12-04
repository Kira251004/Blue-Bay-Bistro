# Blue Bay Bistro API

REST API for the Smart Restaurant Management System (SODV2201, Assignment 2).
Built with **Node.js, Express 5 and MongoDB Atlas (Mongoose)**.

## How to run

1. Go into the server folder and install packages:
   ```bash
   cd server
   npm install
   ```
2. Copy `.env.example` to a new file called `.env` and fill in your own values:
   ```
   PORT=5000
   MONGO_URI=your MongoDB Atlas connection string
   JWT_SECRET=any long random text
   ```
3. Fill the database with starting data:
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   The API runs at `http://localhost:5000/api`.

## Test accounts (created by the seed)

| Role | Email | Password |
|---|---|---|
| Admin | admin@srms.com | admin123 |
| Customer | alex@srms.com | alex123 |

## Testing

Install the VS Code extension **REST Client**, open `requests.http`, send requests 1 and 2 to log in, then click **Send Request** on any other request.

## How it works

```
REST Client / React app
        │  HTTP request: method + URL + JSON body + token
        ▼
server.js ── cors, express.json (reads the body) ──► Router (routes/*.js)
        │
        ▼
Middleware: protect (who are you? → creates req.user) ──► adminOnly (are you an admin?)
        │
        ▼
Controller (controllers/*.js) ── uses ──► Model (models/*.js: rules) ──► MongoDB Atlas
        │          uses helpers: isOwnerOrAdmin, bookingRules.js
        ▼
JSON response (200 / 201)     or     errorHandler (400 / 401 / 403 / 404 / 409 / 500)
```

## Project structure

```
server/
├── config/db.js            connects to MongoDB
├── models/                 data shape + validation rules (User, MenuItem, Order, Reservation, Event)
├── controllers/            what happens for each request
├── routes/                 which URL runs which controller
├── middleware/auth.js      login check (protect) and admin check (adminOnly)
├── middleware/errorHandler.js   turns errors into clear JSON messages
├── utils/bookingRules.js   opening times, closed Mondays, 5 tables per time slot
├── seed.js                 starting data
├── server.js               starts the app
└── requests.http           test requests
```

**Request flow:** request → `server.js` → route → middleware (protect / adminOnly) → controller → model → MongoDB → JSON response

## API endpoints

| Method | URL | Who | What it does |
|---|---|---|---|
| GET | /api/health | Anyone | Check the API is running |
| POST | /api/auth/register | Anyone | Create a customer account |
| POST | /api/auth/login | Anyone | Log in, get a token |
| GET | /api/auth/me | Logged in | Current user |
| GET | /api/users | Admin | All users |
| GET | /api/users/:id | Owner or admin | One user |
| PUT | /api/users/:id | Owner or admin | Update profile (only admins can change roles) |
| DELETE | /api/users/:id | Admin | Delete a user |
| GET | /api/menu | Anyone | Menu (filters: `?category=`, `?dietary=`, `?search=`) |
| GET | /api/menu/:id | Anyone | One dish |
| POST | /api/menu | Admin | Add a dish |
| PUT | /api/menu/:id | Admin | Edit a dish |
| DELETE | /api/menu/:id | Admin | Delete a dish |
| POST | /api/orders | Logged in | Place an order (Pickup or Delivery) |
| GET | /api/orders | Logged in | My orders (admin: all orders) |
| GET | /api/orders/:id | Owner or admin | One order |
| PUT | /api/orders/:id | Owner or admin | Change items while Pending |
| PATCH | /api/orders/:id/status | Admin | Pending → Preparing → Ready → Delivered |
| PATCH | /api/orders/:id/cancel | Owner or admin | Cancel while Pending |
| POST | /api/reservations | Logged in | Book a table |
| GET | /api/reservations | Logged in | My reservations (admin: all) |
| GET | /api/reservations/:id | Owner or admin | One reservation |
| PUT | /api/reservations/:id | Owner or admin | Change a reservation |
| PATCH | /api/reservations/:id/status | Admin | Confirm or cancel |
| PATCH | /api/reservations/:id/cancel | Owner or admin | Cancel |
| POST | /api/events | Logged in | Request a private event |
| GET | /api/events | Logged in | My events (admin: all) |
| GET | /api/events/:id | Owner or admin | One event |
| PUT | /api/events/:id | Owner or admin | Change an event |
| PATCH | /api/events/:id/status | Admin | Approve or cancel |
| PATCH | /api/events/:id/cancel | Owner or admin | Cancel |
| GET | /api/admin/stats | Admin | Dashboard numbers |

Logged-in requests need the header `Authorization: Bearer <token>`.

## Business rules

- Passwords are **hashed** with bcrypt; login gives a **JWT** valid for 1 day.
- Nobody can register as an admin. Customers can only see and edit their **own** data.
- **Orders:** prices always come from the database; $5 delivery fee; can only be changed or cancelled while **Pending**.
- **Reservations:** times 11:00, 12:00, 13:00, 17:00, 18:00, 19:00, 20:00; **closed Mondays**; no past dates; **5 tables per time slot**; the same customer can't book the same time twice.
- **Events:** 10 to 50 guests; only **one event per day**; chosen dishes must be available.

## Status codes

200 OK · 201 Created · 400 Bad data · 401 Not logged in · 403 Not allowed · 404 Not found · 409 Already exists · 500 Server error


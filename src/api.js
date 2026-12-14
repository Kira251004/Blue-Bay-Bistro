// src/api.js: the ONE place where React talks to the backend.
// Every page uses api(...) instead of calling fetch() directly.
const API_URL = 'http://localhost:5000/api';

export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token'); // saved when the user logs in

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        // Send the login token so the backend knows who we are
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // The backend always sends { message: '...' } when something is wrong (400, 401, 403, 404, 409)
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}